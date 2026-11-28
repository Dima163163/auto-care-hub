import { randomUUID } from 'node:crypto'
import { describe, expect, it, vi } from 'vitest'

import { AppDataSource } from '../../database/data-source.js'
import { OutboxEventEntity, OutboxEventStatus } from '../../entities/outbox/outbox-event.entity.js'
import type { MailMessage } from '../../shared/mail/mailer.js'
import { encryptOutboxSecret } from './outbox-secret.js'
import { enqueueOutboxEvent, OUTBOX_MAX_ATTEMPTS, processOutboxBatch } from './outbox.service.js'

async function createEmail(expiresAt = new Date(Date.now() + 3_600_000), template = 'password_reset') {
    const token = `synthetic-recovery-${randomUUID()}`
    const email = `outbox-recovery-${randomUUID()}@example.test`
    const event = await enqueueOutboxEvent({
        type: 'email.send',
        idempotencyKey: `test-outbox-recovery:${randomUUID()}`,
        payload: {
            template,
            email,
            expiresAt: expiresAt.toISOString(),
            frontendOrigin: 'https://example.test',
            encryptedToken: encryptOutboxSecret(token),
            locale: 'en',
        },
    })
    // Other integration files may leave queued events. Select this fixture first
    // and assert only its recipient, without deleting or rescheduling their rows.
    await AppDataSource.getRepository(OutboxEventEntity).update(event.id, { createdAt: new Date(0) })
    const mailer = { send: vi.fn(async (_message: MailMessage) => undefined), verify: vi.fn(async () => undefined) }
    const deliveries = () => mailer.send.mock.calls.map(([message]) => message).filter(message => message.to === email)
    return { event, token, mailer, deliveries }
}

async function rejectCompletionWrite(eventId: string) {
    // Identifiers contain only this trusted prefix and generated UUID hex.
    const name = `test_outbox_completion_${randomUUID().replaceAll('-', '')}`
    await AppDataSource.query(`CREATE FUNCTION "${name}"() RETURNS trigger LANGUAGE plpgsql AS $fn$
        BEGIN
            IF NEW."id"::text = TG_ARGV[0] AND NEW."status"::text = 'completed' THEN
                RAISE EXCEPTION 'Synthetic outbox completion write failure';
            END IF;
            RETURN NEW;
        END;
    $fn$`)
    try {
        await AppDataSource.query(`CREATE TRIGGER "${name}" BEFORE UPDATE ON "outbox_events"
            FOR EACH ROW EXECUTE FUNCTION "${name}"('${eventId}')`)
    } catch (error) {
        await AppDataSource.query(`DROP FUNCTION "${name}"()`)
        throw error
    }
    return async () => {
        await AppDataSource.query(`DROP TRIGGER IF EXISTS "${name}" ON "outbox_events"`)
        await AppDataSource.query(`DROP FUNCTION IF EXISTS "${name}"()`)
    }
}

describe('outbox recovery with PostgreSQL write failures', () => {
    it('preserves the committed claim and original token, then recovers an expired claim', async () => {
        const { event, token, mailer, deliveries } = await createEmail()
        const repository = AppDataSource.getRepository(OutboxEventEntity)
        const restoreWrites = await rejectCompletionWrite(event.id)
        try {
            await expect(processOutboxBatch(mailer)).rejects.toThrow('Synthetic outbox completion write failure')
            expect(deliveries()).toHaveLength(1)
            const claimed = await repository.findOneByOrFail({ id: event.id })
            expect(claimed).toMatchObject({
                status: OutboxEventStatus.Processing,
                attempts: 1,
                processedAt: null,
                lastError: null,
                lockedAt: expect.any(Date),
            })
            expect(claimed.payload.encryptedToken).toBe(event.payload.encryptedToken)
            const [raw] = await AppDataSource.query('SELECT payload FROM outbox_events WHERE id = $1', [event.id]) as Array<{ payload: unknown }>
            expect(JSON.stringify(raw.payload)).not.toContain(token)

            await restoreWrites()
            // A fresh claim cannot be dispatched by another worker.
            await processOutboxBatch(mailer)
            expect(deliveries()).toHaveLength(1)
            await repository.update(event.id, { lockedAt: new Date(Date.now() - 11 * 60_000) })
            await processOutboxBatch(mailer)

            const recovered = await repository.findOneByOrFail({ id: event.id })
            expect(recovered).toMatchObject({ status: OutboxEventStatus.Completed, attempts: 2, lockedAt: null, lastError: null })
            expect(recovered.processedAt).toBeInstanceOf(Date)
            expect(recovered.payload).not.toHaveProperty('encryptedToken')
            expect(deliveries()).toHaveLength(2)
            expect(deliveries()[1]).toEqual(deliveries()[0])
            expect(deliveries()[1]?.text).toContain(`token=${token}`)
        } finally {
            await restoreWrites()
            await repository.delete(event.id)
        }
    })

    it('dead-letters an expired final claim without repeating an uncertain final delivery', async () => {
        const { event, mailer, deliveries } = await createEmail()
        const repository = AppDataSource.getRepository(OutboxEventEntity)
        await repository.update(event.id, { attempts: OUTBOX_MAX_ATTEMPTS - 1 })
        const restoreWrites = await rejectCompletionWrite(event.id)
        try {
            await expect(processOutboxBatch(mailer)).rejects.toThrow('Synthetic outbox completion write failure')
            expect(await repository.findOneByOrFail({ id: event.id })).toMatchObject({
                status: OutboxEventStatus.Processing,
                attempts: OUTBOX_MAX_ATTEMPTS,
            })
            await restoreWrites()
            await repository.update(event.id, { lockedAt: new Date(Date.now() - 11 * 60_000) })
            await processOutboxBatch(mailer)

            const abandoned = await repository.findOneByOrFail({ id: event.id })
            expect(abandoned).toMatchObject({
                status: OutboxEventStatus.DeadLetter,
                attempts: OUTBOX_MAX_ATTEMPTS,
                lockedAt: null,
                processedAt: null,
                lastError: 'Worker stopped before recording the final delivery result.',
            })
            expect(abandoned.payload).not.toHaveProperty('encryptedToken')
            expect(deliveries()).toHaveLength(1)
        } finally {
            await restoreWrites()
            await repository.delete(event.id)
        }
    })

    it.each(['password_reset', 'password_setup', 'email_verification', 'provider_invitation'])(
        'persists dead letter and erases an expired %s token without delivery',
        async (template) => {
            const { event, mailer, deliveries } = await createEmail(new Date(Date.now() - 60_000), template)
            const repository = AppDataSource.getRepository(OutboxEventEntity)
            try {
                await processOutboxBatch(mailer)
                const expired = await repository.findOneByOrFail({ id: event.id })
                expect(expired).toMatchObject({
                    status: OutboxEventStatus.DeadLetter,
                    attempts: 1,
                    lockedAt: null,
                    processedAt: null,
                    lastError: 'Email link expired before delivery. Request a new link.',
                })
                expect(expired.payload).not.toHaveProperty('encryptedToken')
                expect(deliveries()).toHaveLength(0)
            } finally {
                await repository.delete(event.id)
            }
        },
    )
})

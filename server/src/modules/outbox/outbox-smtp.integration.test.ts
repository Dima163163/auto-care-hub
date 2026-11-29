import { randomUUID } from 'node:crypto'
import { describe, expect, it } from 'vitest'

import { AppDataSource } from '../../database/data-source.js'
import { OutboxEventEntity, OutboxEventStatus } from '../../entities/outbox/outbox-event.entity.js'
import { SmtpMailer } from '../../shared/mail/smtp-mailer.js'
import { startSmtpFixture } from '../../test/smtp-fixture.js'
import { encryptOutboxSecret } from './outbox-secret.js'
import { enqueueOutboxEvent, processOutboxBatch } from './outbox.service.js'

function createSmtpMailer(port: number) {
    return new SmtpMailer(
        { host: '127.0.0.1', port, secure: false, user: 'synthetic-user', password: 'synthetic-password', from: 'sender@example.test' },
        { allowInsecureLoopback: true },
    )
}

async function queueEmail(template: string, expired = false) {
    const token = `synthetic-smtp-${randomUUID()}`
    const email = `smtp-${randomUUID()}@example.test`
    const event = await enqueueOutboxEvent({
        type: 'email.send',
        idempotencyKey: `test-smtp:${randomUUID()}`,
        payload: {
            template, email, locale: 'en',
            expiresAt: new Date(Date.now() + (expired ? -60_000 : 3_600_000)).toISOString(),
            frontendOrigin: 'https://example.test',
            encryptedToken: encryptOutboxSecret(token),
        },
    })
    // Select our own fixture first without deleting unrelated queued events.
    await AppDataSource.getRepository(OutboxEventEntity).update(event.id, { createdAt: new Date(0) })
    return { event, token, email }
}

async function withinSafetyBudget<T>(operation: Promise<T>, timeoutMs: number) {
    let timer: ReturnType<typeof setTimeout> | undefined
    try {
        return await Promise.race([
            operation,
            new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error('Synthetic SMTP safety budget exceeded')), timeoutMs) }),
        ])
    } finally {
        clearTimeout(timer)
    }
}

describe('outbox delivery over real loopback SMTP', () => {
    it('rejects an SMTP server without STARTTLS before authenticating', async () => {
        const smtp = await startSmtpFixture()
        const mailer = new SmtpMailer({ host: '127.0.0.1', port: smtp.port, secure: false, user: 'synthetic-user', password: 'synthetic-password', from: 'sender@example.test' })
        let verifyError: unknown
        try {
            try { await mailer.verify() } catch (error) { verifyError = error }
            expect(smtp.authenticationAttempts).toBe(0)
            expect(verifyError).toMatchObject({ code: 'ETLS' })
            expect(smtp.messages).toHaveLength(0)
        } finally {
            await smtp.close()
        }
    })

    it.each(['password_reset', 'password_setup', 'email_verification', 'provider_invitation'])(
        'delivers a live %s link and never transmits an expired link',
        async template => {
            const smtp = await startSmtpFixture()
            const live = await queueEmail(template)
            const expired = await queueEmail(template, true)
            const repository = AppDataSource.getRepository(OutboxEventEntity)
            try {
                const mailer = createSmtpMailer(smtp.port)
                await mailer.verify()
                await processOutboxBatch(mailer)
                const delivered = smtp.messages.filter(message => message.recipients.includes(live.email))
                expect(delivered).toHaveLength(1)
                expect(delivered[0]?.accepted).toBe(true)
                const decodedQuotedPrintable = delivered[0]?.raw.replace(/=\r\n/g, '').replace(/=3D/gi, '=')
                expect(decodedQuotedPrintable).toContain(`token=${live.token}`)
                expect(smtp.messages.some(message => message.recipients.includes(expired.email))).toBe(false)
                const completed = await repository.findOneByOrFail({ id: live.event.id })
                const discarded = await repository.findOneByOrFail({ id: expired.event.id })
                expect(completed.status).toBe(OutboxEventStatus.Completed)
                expect(discarded.status).toBe(OutboxEventStatus.DeadLetter)
                expect(completed.payload).not.toHaveProperty('encryptedToken')
                expect(discarded.payload).not.toHaveProperty('encryptedToken')
            } finally {
                await smtp.close()
                await repository.delete([live.event.id, expired.event.id])
            }
        },
        15_000,
    )

    it('retains the token after a temporary SMTP rejection and delivers it on retry', async () => {
        const smtp = await startSmtpFixture('reject-recipient')
        const { event, token, email } = await queueEmail('password_reset')
        smtp.setTargetRecipient(email)
        const repository = AppDataSource.getRepository(OutboxEventEntity)
        try {
            const mailer = createSmtpMailer(smtp.port)
            await processOutboxBatch(mailer)
            const failed = await repository.findOneByOrFail({ id: event.id })
            expect(failed).toMatchObject({ status: OutboxEventStatus.Failed, attempts: 1, processedAt: null, lockedAt: null })
            expect(failed.payload.encryptedToken).toBe(event.payload.encryptedToken)
            expect(failed.availableAt.getTime()).toBeGreaterThan(Date.now())
            expect(failed.lastError).not.toContain(email)
            expect(failed.lastError).not.toContain(token)
            expect(smtp.messages.some(message => message.recipients.includes(email))).toBe(false)

            smtp.setMode('accept')
            await repository.update(event.id, { availableAt: new Date(Date.now() - 1) })
            await processOutboxBatch(mailer)
            const retried = await repository.findOneByOrFail({ id: event.id })
            expect(retried).toMatchObject({ status: OutboxEventStatus.Completed, attempts: 2, lastError: null })
            expect(retried.payload).not.toHaveProperty('encryptedToken')
            expect(smtp.messages.filter(message => message.recipients.includes(email))).toHaveLength(1)
        } finally {
            await smtp.close()
            await repository.delete(event.id)
        }
    }, 15_000)

    it('closes a connection whose server never sends its greeting', async () => {
        const smtp = await startSmtpFixture('stall-greeting')
        const operation = createSmtpMailer(smtp.port).verify()
        try {
            await expect(withinSafetyBudget(operation, 12_000))
                .rejects.toMatchObject({ code: 'ETIMEDOUT' })
        } finally {
            await smtp.close()
            await operation.catch(() => undefined)
        }
    }, 15_000)

    it('returns a stalled DATA delivery to failed with its token intact', async () => {
        const smtp = await startSmtpFixture('stall-data')
        const { event, email } = await queueEmail('password_reset')
        smtp.setTargetRecipient(email)
        const repository = AppDataSource.getRepository(OutboxEventEntity)
        const operation = processOutboxBatch(createSmtpMailer(smtp.port))
        try {
            await withinSafetyBudget(operation, 40_000)
            const failed = await repository.findOneByOrFail({ id: event.id })
            expect(failed).toMatchObject({ status: OutboxEventStatus.Failed, attempts: 1, processedAt: null, lockedAt: null })
            expect(failed.payload.encryptedToken).toBe(event.payload.encryptedToken)
            expect(failed.lastError).not.toContain(email)
            expect(smtp.messages.find(message => message.recipients.includes(email))?.accepted).toBe(false)
        } finally {
            await smtp.close()
            await operation.catch(() => undefined)
            await repository.delete(event.id)
        }
    }, 45_000)
})

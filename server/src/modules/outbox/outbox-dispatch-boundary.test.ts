import { randomUUID } from 'node:crypto'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { AppDataSource } from '../../database/data-source.js'
import { OutboxEventEntity, OutboxEventStatus } from '../../entities/outbox/outbox-event.entity.js'
import { encryptOutboxSecret } from './outbox-secret.js'
import { processOutboxBatch } from './outbox.service.js'

function prepareEvent() {
    const event = Object.assign(new OutboxEventEntity(), {
        id: randomUUID(),
        type: 'email.send',
        attempts: 0,
        status: OutboxEventStatus.Pending,
        lockedAt: null,
        processedAt: null,
        lastError: null,
        payload: {
            template: 'password_reset',
            email: 'outbox-boundary@example.test',
            expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
            frontendOrigin: 'https://example.test',
            encryptedToken: encryptOutboxSecret('synthetic-boundary-token'),
            locale: 'en',
        },
    })
    let storedClaim = structuredClone({ ...event, payload: event.payload })
    const query = {
        where: vi.fn().mockReturnThis(),
        andWhere: vi.fn().mockReturnThis(),
        orderBy: vi.fn().mockReturnThis(),
        setLock: vi.fn().mockReturnThis(),
        setOnLocked: vi.fn().mockReturnThis(),
        take: vi.fn().mockReturnThis(),
        getMany: vi.fn().mockResolvedValueOnce([]).mockResolvedValueOnce([event]),
    }
    const save = vi.fn(async (value: OutboxEventEntity) => {
        storedClaim = structuredClone({ ...value, payload: value.payload })
        return value
    })
    const repository = {
        createQueryBuilder: () => query,
        save,
        count: vi.fn(async () => 0),
        countBy: vi.fn(async () => 0),
    }
    vi.spyOn(AppDataSource, 'transaction').mockImplementation(async (run) => {
        if (typeof run !== 'function') throw new Error('Unexpected transaction signature')
        return run({ getRepository: () => ({
            createQueryBuilder: () => query,
            save: async (events: OutboxEventEntity[]) => {
                storedClaim = structuredClone({ ...event, payload: event.payload })
                return events
            },
        }) } as unknown as Parameters<typeof run>[0])
    })
    vi.spyOn(AppDataSource, 'getRepository').mockReturnValue(
        repository as unknown as ReturnType<typeof AppDataSource.getRepository>,
    )
    const mailer = { send: vi.fn(async () => undefined), verify: vi.fn(async () => undefined) }
    return { event, get storedClaim() { return storedClaim }, save, mailer }
}

afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
})

describe('outbox dispatch persistence boundary', () => {
    it.each(['password_reset', 'password_setup', 'email_verification', 'provider_invitation'])(
        'discards an expired %s link without calling mail transport',
        async (template) => {
            const { event, save, mailer } = prepareEvent()
            event.payload.template = template
            event.payload.expiresAt = new Date(Date.now() - 3_600_000).toISOString()

            await expect(processOutboxBatch(mailer)).resolves.toMatchObject({ failed: 1, completed: 0 })

            expect(mailer.send).not.toHaveBeenCalled()
            expect(save).toHaveBeenCalledWith(expect.objectContaining({
                status: OutboxEventStatus.DeadLetter,
                lockedAt: null,
                processedAt: null,
                attempts: 1,
                lastError: 'Email link expired before delivery. Request a new link.',
            }))
            expect(event.payload).not.toHaveProperty('encryptedToken')
        },
    )

    it('expires a token exactly at its deadline', async () => {
        vi.useFakeTimers()
        const { event, mailer } = prepareEvent()
        event.payload.expiresAt = new Date().toISOString()

        await processOutboxBatch(mailer)

        expect(mailer.send).not.toHaveBeenCalled()
        expect(event.status).toBe(OutboxEventStatus.DeadLetter)
    })

    it.each(['password_reset', 'password_setup', 'email_verification', 'provider_invitation'])(
        'delivers a live %s link and redacts it only after delivery',
        async (template) => {
            const { event, mailer } = prepareEvent()
            event.payload.template = template

            await expect(processOutboxBatch(mailer)).resolves.toMatchObject({ completed: 1, failed: 0 })

            expect(mailer.send).toHaveBeenCalledTimes(1)
            expect(event.status).toBe(OutboxEventStatus.Completed)
            expect(event.payload).not.toHaveProperty('encryptedToken')
        },
    )

    it('propagates a failed completion write without saving a failed redacted event', async () => {
        const fixture = prepareEvent()
        const { save, mailer } = fixture
        const writeError = new Error('Synthetic completion write failure')
        save.mockRejectedValueOnce(writeError)

        await expect(processOutboxBatch(mailer)).rejects.toBe(writeError)

        expect(mailer.send).toHaveBeenCalledTimes(1)
        expect(save).toHaveBeenCalledTimes(1)
        expect(save).toHaveBeenCalledWith(expect.objectContaining({
            status: OutboxEventStatus.Completed,
            processedAt: expect.any(Date),
            lockedAt: null,
        }))
        expect(fixture.storedClaim.status).toBe(OutboxEventStatus.Processing)
        expect(fixture.storedClaim.payload).toHaveProperty('encryptedToken')
    })

    it('retains the token and schedules another attempt when delivery fails', async () => {
        const { save, mailer } = prepareEvent()
        mailer.send.mockRejectedValueOnce(new Error('Synthetic mail failure'))

        await expect(processOutboxBatch(mailer)).resolves.toMatchObject({ failed: 1, completed: 0 })

        expect(save).toHaveBeenCalledWith(expect.objectContaining({
            status: OutboxEventStatus.Failed,
            processedAt: null,
            availableAt: expect.any(Date),
            payload: expect.objectContaining({ encryptedToken: expect.any(String) }),
        }))
    })
})

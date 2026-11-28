import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { AppDataSource } from '../../database/data-source.js'
import {
    AutomotiveBookingMode,
    AutomotiveMarketCountryEntity,
    AutomotiveMarketEntity,
    AutomotivePriceType,
    AutomotiveProviderEntity,
    AutomotiveProviderStatus,
    AutomotiveServiceDefinitionEntity,
    AutomotiveServiceLocationEntity,
    AutomotiveServiceOfferingEntity,
    AutoCareCapacityResourceEntity,
    AutoCareCapacityResourceType,
    AutoCareQuoteStatus,
    AutoCareChatThreadEntity,
    AutoCareRescheduleRequestEntity,
    AutoCareRescheduleStatus,
    AutoCareRepairEventEntity,
    OutboxEventEntity,
    ServiceRequestEntity,
    ServiceRequestStatus,
    AutoCareServiceQuoteEntity,
} from '../../entities/index.js'
import { UserEntity, UserRole, UserStatus } from '../../entities/user/user.entity.js'
import { AppError } from '../../shared/errors/app-error.js'
import {
    cancelAutoCareServiceRequest,
    completeAutoCareServiceRequest,
    confirmOwnerAutoCareServiceRequest,
    createAutoCareServiceRequest,
    createAutoCareServiceQuote,
    getAutoCareServiceRequest,
    acceptAutoCareServiceQuote,
    declineAutoCareServiceQuote,
    decideAutoCareServiceReschedule,
    markAutoCareServiceRequestNoShow,
    requestAutoCareServiceReschedule,
} from './autocare-request.service.js'
import { expireAutoCareServiceQuotes } from './quote-expiry.service.js'
import { notifyAutoCareParticipant } from './request-effects.service.js'
import { getAutoCareAvailability } from './request-availability.service.js'

describe('AutoCare appointment capacity integration', () => {
    const suffix = `${Date.now()}`
    const createdRequestIds: string[] = []
    let owner: UserEntity
    let client: UserEntity
    let country: AutomotiveMarketCountryEntity
    let countryCreated = false
    let market: AutomotiveMarketEntity
    let provider: AutomotiveProviderEntity
    let location: AutomotiveServiceLocationEntity
    let definition: AutomotiveServiceDefinitionEntity
    let offering: AutomotiveServiceOfferingEntity

    beforeAll(async () => {
        const userRepository = AppDataSource.getRepository(UserEntity)
        owner = await userRepository.save(userRepository.create({
            name: 'Capacity Owner',
            email: `capacity-owner-${suffix}@example.com`,
            role: UserRole.Owner,
            status: UserStatus.Active,
            passwordHash: 'hash',
            emailVerifiedAt: new Date(),
        }))
        client = await userRepository.save(userRepository.create({
            name: 'Capacity Client',
            email: `capacity-client-${suffix}@example.com`,
            role: UserRole.Client,
            status: UserStatus.Active,
            passwordHash: 'hash',
            emailVerifiedAt: new Date(),
        }))
        const countryRepository = AppDataSource.getRepository(AutomotiveMarketCountryEntity)
        const existingRussianCountry = await countryRepository.findOneBy({ code: 'RU' })
        country = existingRussianCountry ?? await countryRepository.save(countryRepository.create({
            code: 'RU',
            names: { en: 'Russia', ru: 'Россия' },
            defaultLocale: 'ru',
            supportedLocales: ['ru', 'en'],
            timezone: 'Europe/Samara',
            currencyCode: 'RUB',
            capabilities: {},
            legalLinks: {},
            active: true,
        }))
        countryCreated = !existingRussianCountry
        market = await AppDataSource.getRepository(AutomotiveMarketEntity).save(
            AppDataSource.getRepository(AutomotiveMarketEntity).create({
                countryId: country.id,
                countryCode: 'RU',
                countryName: 'Россия',
                cityCode: `capacity-${suffix}`,
                cityName: 'Capacity Test',
                regionCode: null,
                regionName: null,
                centerLatitude: null,
                centerLongitude: null,
                currencyCode: 'RUB',
                defaultLocale: 'ru',
                supportedLocales: ['ru', 'en'],
                timezone: 'Europe/Samara',
                launchReady: true,
            }),
        )
        provider = await AppDataSource.getRepository(AutomotiveProviderEntity).save(
            AppDataSource.getRepository(AutomotiveProviderEntity).create({
                ownerId: owner.id,
                name: `Capacity Garage ${suffix}`,
                description: null,
                status: AutomotiveProviderStatus.Active,
                verified: false,
                yearsActive: 0,
                staffCount: 1,
                rating: 0,
                reviewCount: 0,
                workstationCount: 1,
            }),
        )
        location = await AppDataSource.getRepository(AutomotiveServiceLocationEntity).save(
            AppDataSource.getRepository(AutomotiveServiceLocationEntity).create({
                providerId: provider.id,
                marketId: market.id,
                zoneId: null,
                address: 'Capacity street, 1',
                hours: '08:00-21:00',
                appointmentCapacity: 1,
                timezone: 'UTC',
                weeklySchedule: {
                    mon: { open: '08:00', close: '21:00', closed: false },
                    tue: { open: '08:00', close: '21:00', closed: false },
                    wed: { open: '08:00', close: '21:00', closed: false },
                    thu: { open: '08:00', close: '21:00', closed: false },
                    fri: { open: '08:00', close: '21:00', closed: false },
                    sat: { open: '08:00', close: '21:00', closed: false },
                    sun: { open: '08:00', close: '21:00', closed: false },
                },
                blackoutDates: [],
                latitude: null,
                longitude: null,
                supportsMobile: false,
                supportsPickup: false,
                coverageRadiusKm: null,
                dispatchBasePriceMinor: 0,
                etaMinutes: null,
            }),
        )
        definition = await AppDataSource.getRepository(AutomotiveServiceDefinitionEntity).save(
            AppDataSource.getRepository(AutomotiveServiceDefinitionEntity).create({
                slug: `capacity-oil-${suffix}`,
                categorySlug: 'maintenance',
                labels: { en: 'Capacity oil service' },
                priceType: AutomotivePriceType.From,
                comparisonAttributes: [],
                active: true,
            }),
        )
        offering = await AppDataSource.getRepository(AutomotiveServiceOfferingEntity).save(
            AppDataSource.getRepository(AutomotiveServiceOfferingEntity).create({
                locationId: location.id,
                definitionId: definition.id,
                description: null,
                priceFromMinor: 1_000,
                priceToMinor: null,
                currencyCode: 'RUB',
                durationMinutes: 60,
                inclusions: [],
                warrantyText: null,
                active: true,
                bookingMode: AutomotiveBookingMode.Request,
            }),
        )
    })

    afterAll(async () => {
        if (!AppDataSource.isInitialized) return
        if (createdRequestIds.length > 0) {
            await AppDataSource.getRepository(OutboxEventEntity)
                .createQueryBuilder()
                .delete()
                .where(`"payload" -> 'metadata' ->> 'serviceRequestId' IN (:...requestIds)`, { requestIds: createdRequestIds })
                .execute()
            await AppDataSource.getRepository(AutoCareRepairEventEntity)
                .createQueryBuilder()
                .delete()
                .where('"requestId" IN (:...requestIds)', { requestIds: createdRequestIds })
                .execute()
            await AppDataSource.getRepository(AutoCareChatThreadEntity)
                .createQueryBuilder()
                .delete()
                .where('"requestId" IN (:...requestIds)', { requestIds: createdRequestIds })
                .execute()
            await AppDataSource.getRepository(ServiceRequestEntity)
                .createQueryBuilder()
                .delete()
                .where('id IN (:...requestIds)', { requestIds: createdRequestIds })
                .execute()
        }
        if (offering) await AppDataSource.getRepository(AutomotiveServiceOfferingEntity).delete({ id: offering.id })
        if (definition) await AppDataSource.getRepository(AutomotiveServiceDefinitionEntity).delete({ id: definition.id })
        if (location) await AppDataSource.getRepository(AutomotiveServiceLocationEntity).delete({ id: location.id })
        if (provider) await AppDataSource.getRepository(AutomotiveProviderEntity).delete({ id: provider.id })
        if (market) await AppDataSource.getRepository(AutomotiveMarketEntity).delete({ id: market.id })
        if (country && countryCreated) await AppDataSource.getRepository(AutomotiveMarketCountryEntity).delete({ id: country.id })
        if (owner) await AppDataSource.getRepository(UserEntity).delete({ id: owner.id })
        if (client) await AppDataSource.getRepository(UserEntity).delete({ id: client.id })
    })

    it('keeps a persisted blackout closed for availability, creation, confirmation and rescheduling', async () => {
        const preferredAt = new Date(Date.now() + 40 * 24 * 60 * 60 * 1_000)
        preferredAt.setUTCHours(10, 0, 0, 0)
        const day = preferredAt.toISOString().slice(0, 10)
        const locations = AppDataSource.getRepository(AutomotiveServiceLocationEntity)
        const requests = AppDataSource.getRepository(ServiceRequestEntity)
        let requestId: string | undefined
        try {
            await locations.update(location.id, { blackoutDates: [day] })
            expect((await locations.findOneByOrFail({ id: location.id })).blackoutDates).toEqual([day])
            expect((await getAutoCareAvailability(provider.id, location.id, offering.id, day)).slots).toEqual([])
            await expect(createAutoCareServiceRequest(client, {
                providerId: provider.id, locationId: location.id, offeringId: offering.id,
                preferredAt: preferredAt.toISOString(),
                contactSnapshot: { name: 'Capacity Client', phone: '+10000000000' },
                note: null,
            })).rejects.toMatchObject({ statusCode: 409 })
            const request = await requests.save(requests.create({
                clientId: client.id, providerId: provider.id, locationId: location.id,
                definitionId: definition.id, offeringId: offering.id, preferredAt,
                contactSnapshot: {}, status: ServiceRequestStatus.AwaitingReply,
                clientConfirmedAt: new Date(),
            }))
            requestId = request.id
            await expect(confirmOwnerAutoCareServiceRequest(owner, request.id)).rejects.toMatchObject({ statusCode: 409 })
            const original = new Date(preferredAt.getTime() - 24 * 60 * 60 * 1_000)
            await requests.update(request.id, {
                status: ServiceRequestStatus.Accepted, preferredAt: original, providerConfirmedAt: new Date(),
            })
            await expect(requestAutoCareServiceReschedule(owner, request.id, {
                proposedAt: preferredAt.toISOString(), reason: 'Move visit',
            })).rejects.toMatchObject({ statusCode: 409 })
            expect((await requests.findOneByOrFail({ id: request.id })).preferredAt).toEqual(original)
            expect(await AppDataSource.getRepository(AutoCareRescheduleRequestEntity).countBy({ requestId: request.id })).toBe(0)
            await locations.update(location.id, { blackoutDates: [] })
            const proposal = await requestAutoCareServiceReschedule(owner, request.id, {
                proposedAt: preferredAt.toISOString(),
            })
            await locations.update(location.id, { blackoutDates: [day] })
            await expect(decideAutoCareServiceReschedule(client, request.id, proposal.id, 'accept'))
                .rejects.toMatchObject({ statusCode: 409 })
            expect((await requests.findOneByOrFail({ id: request.id })).preferredAt).toEqual(original)
        } finally {
            await locations.update(location.id, { blackoutDates: [] })
            if (requestId) {
                await AppDataSource.getRepository(AutoCareRescheduleRequestEntity).delete({ requestId })
                await requests.delete(requestId)
            }
        }
    })

    it('allows only one concurrent confirmation when a branch capacity is one', async () => {
        const preferredAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1_000)
        preferredAt.setUTCHours(10, 0, 0, 0)
        const requestRepository = AppDataSource.getRepository(ServiceRequestEntity)
        const requests = await requestRepository.save([1, 2].map(() => requestRepository.create({
            clientId: client.id,
            providerId: provider.id,
            locationId: location.id,
            definitionId: definition.id,
            offeringId: offering.id,
            offeringSnapshot: {
                serviceSlug: definition.slug,
                serviceLabels: definition.labels,
                description: null,
                priceFromMinor: offering.priceFromMinor,
                priceToMinor: null,
                currencyCode: offering.currencyCode,
                durationMinutes: offering.durationMinutes,
                inclusions: [],
                warrantyText: null,
                priceType: definition.priceType,
                bookingMode: offering.bookingMode,
            },
            vehicleSnapshot: null,
            contactSnapshot: {},
            preferredAt,
            note: null,
            idempotencyKey: null,
            status: ServiceRequestStatus.AwaitingReply,
            clientConfirmedAt: new Date(),
            providerConfirmedAt: null,
        })))
        createdRequestIds.push(...requests.map(({ id }) => id))

        const results = await Promise.allSettled(
            requests.map((request) => confirmOwnerAutoCareServiceRequest(owner, request.id)),
        )
        const fulfilled = results.filter((result) => result.status === 'fulfilled')
        const rejected = results.filter((result): result is PromiseRejectedResult => result.status === 'rejected')

        expect(fulfilled).toHaveLength(1)
        expect(rejected).toHaveLength(1)
        expect(rejected[0]?.reason).toBeInstanceOf(AppError)
        expect((rejected[0]?.reason as AppError).statusCode).toBe(409)
        expect(await requestRepository.countBy({ locationId: location.id, status: ServiceRequestStatus.Accepted })).toBe(1)
    })

    it('returns the same persisted request for a repeated idempotent submission', async () => {
        const preferredAt = new Date(Date.now() + 9 * 24 * 60 * 60 * 1_000)
        preferredAt.setUTCHours(11, 0, 0, 0)
        const input = {
            providerId: provider.id,
            locationId: location.id,
            offeringId: offering.id,
            preferredAt: preferredAt.toISOString(),
            contactSnapshot: { name: 'Capacity Client', phone: '+10000000000' },
            note: 'Repeated request should not create a duplicate.',
            idempotencyKey: `repeat-request-${suffix}`,
        }

        const [first, repeated] = await Promise.all([
            createAutoCareServiceRequest(client, input),
            createAutoCareServiceRequest(client, {
                ...input,
                // PostgreSQL JSONB may return object keys in a different order;
                // idempotency must compare the payload semantically.
                contactSnapshot: { phone: '+10000000000', name: 'Capacity Client' },
            }),
        ])
        createdRequestIds.push(first.id)

        expect(repeated.id).toBe(first.id)
        expect(await AppDataSource.getRepository(ServiceRequestEntity).countBy({
            clientId: client.id,
            idempotencyKey: input.idempotencyKey,
        })).toBe(1)
    })

    it('allows only one concurrent instant booking for the same branch capacity', async () => {
        offering.bookingMode = AutomotiveBookingMode.Instant
        await AppDataSource.getRepository(AutomotiveServiceOfferingEntity).save(offering)
        const preferredAt = new Date(Date.now() + 8 * 24 * 60 * 60 * 1_000)
        preferredAt.setUTCHours(14, 0, 0, 0)

        const results = await Promise.allSettled([1, 2].map((index) => createAutoCareServiceRequest(client, {
            providerId: provider.id,
            locationId: location.id,
            offeringId: offering.id,
            preferredAt: preferredAt.toISOString(),
            contactSnapshot: { name: 'Capacity Client', phone: '+10000000000' },
            note: `Instant capacity test ${index}`,
            idempotencyKey: `capacity-instant-${suffix}-${index}`,
        })))
        const fulfilled = results.filter((result): result is PromiseFulfilledResult<{ id: string }> => result.status === 'fulfilled')
        const rejected = results.filter((result): result is PromiseRejectedResult => result.status === 'rejected')
        createdRequestIds.push(...fulfilled.map((result) => result.value.id))

        expect(fulfilled).toHaveLength(1)
        expect(rejected).toHaveLength(1)
        expect(rejected[0]?.reason).toBeInstanceOf(AppError)
        expect((rejected[0]?.reason as AppError).statusCode).toBe(409)

        const acceptedAtSlot = await AppDataSource.getRepository(ServiceRequestEntity).find({
            where: { locationId: location.id, status: ServiceRequestStatus.Accepted },
        })
        expect(acceptedAtSlot.filter((request) => request.preferredAt?.getTime() === preferredAt.getTime())).toHaveLength(1)
    })

    it('enforces specialist capacity independently from the branch capacity', async () => {
        location.appointmentCapacity = 2
        await AppDataSource.getRepository(AutomotiveServiceLocationEntity).save(location)
        const resourceRepository = AppDataSource.getRepository(AutoCareCapacityResourceEntity)
        const specialist = await resourceRepository.save(resourceRepository.create({
            providerId: provider.id,
            locationId: location.id,
            type: AutoCareCapacityResourceType.Specialist,
            name: `Only specialist ${suffix}`,
            capacity: 1,
            active: true,
            metadata: {},
        }))
        offering.bookingMode = AutomotiveBookingMode.Instant
        // Pin this offering to the single specialist by id.  Resource type
        // requirements are additive, so setting both would intentionally ask
        // for a second specialist.
        offering.requiredResourceTypes = []
        offering.requiredResourceIds = [specialist.id]
        await AppDataSource.getRepository(AutomotiveServiceOfferingEntity).save(offering)

        const preferredAt = new Date(Date.now() + 10 * 24 * 60 * 60 * 1_000)
        preferredAt.setUTCHours(15, 0, 0, 0)
        const results = await Promise.allSettled([1, 2].map((index) => createAutoCareServiceRequest(client, {
            providerId: provider.id,
            locationId: location.id,
            offeringId: offering.id,
            preferredAt: preferredAt.toISOString(),
            contactSnapshot: { name: 'Capacity Client', phone: '+10000000000' },
            note: `Specialist capacity test ${index}`,
            idempotencyKey: `capacity-specialist-${suffix}-${index}`,
        })))
        const fulfilled = results.filter((result): result is PromiseFulfilledResult<{ id: string }> => result.status === 'fulfilled')
        const rejected = results.filter((result): result is PromiseRejectedResult => result.status === 'rejected')
        createdRequestIds.push(...fulfilled.map((result) => result.value.id))

        expect(fulfilled).toHaveLength(1)
        expect(rejected).toHaveLength(1)
        expect(rejected[0]?.reason).toBeInstanceOf(AppError)
        expect((rejected[0]?.reason as AppError).statusCode).toBe(409)
        expect(await resourceRepository.createQueryBuilder('resource')
            .innerJoin('autocare_capacity_reservations', 'reservation', 'reservation.resourceId = resource.id')
            .where('resource.id = :resourceId', { resourceId: specialist.id })
            .andWhere('reservation.status = :status', { status: 'active' })
            .getCount()).toBe(1)
    })

    it('serializes concurrent reschedule proposals and makes the winning proposal idempotent', async () => {
        offering.bookingMode = AutomotiveBookingMode.Request
        offering.requiredResourceTypes = []
        offering.requiredResourceIds = []
        await AppDataSource.getRepository(AutomotiveServiceOfferingEntity).save(offering)

        const preferredAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1_000)
        preferredAt.setUTCHours(10, 0, 0, 0)
        const requestRepository = AppDataSource.getRepository(ServiceRequestEntity)
        const request = await requestRepository.save(requestRepository.create({
            clientId: client.id,
            providerId: provider.id,
            locationId: location.id,
            definitionId: definition.id,
            offeringId: offering.id,
            offeringSnapshot: {
                serviceSlug: definition.slug,
                serviceLabels: definition.labels,
                description: null,
                priceFromMinor: offering.priceFromMinor,
                priceToMinor: null,
                currencyCode: offering.currencyCode,
                durationMinutes: offering.durationMinutes,
                inclusions: [],
                warrantyText: null,
                priceType: definition.priceType,
                bookingMode: offering.bookingMode,
            },
            vehicleSnapshot: null,
            contactSnapshot: { name: client.name, phone: '+10000000000' },
            preferredAt,
            note: null,
            idempotencyKey: null,
            status: ServiceRequestStatus.Accepted,
            clientConfirmedAt: new Date(),
            providerConfirmedAt: new Date(),
        }))
        createdRequestIds.push(request.id)

        const firstProposedAt = new Date(Date.now() + 15 * 24 * 60 * 60 * 1_000)
        firstProposedAt.setUTCHours(11, 0, 0, 0)
        const secondProposedAt = new Date(Date.now() + 16 * 24 * 60 * 60 * 1_000)
        secondProposedAt.setUTCHours(12, 0, 0, 0)
        const results = await Promise.allSettled([
            requestAutoCareServiceReschedule(owner, request.id, { proposedAt: firstProposedAt.toISOString() }),
            requestAutoCareServiceReschedule(owner, request.id, { proposedAt: secondProposedAt.toISOString() }),
        ])
        const fulfilled = results.filter((result) => result.status === 'fulfilled')
        const rejected = results.filter((result): result is PromiseRejectedResult => result.status === 'rejected')
        expect(fulfilled).toHaveLength(1)
        expect(rejected).toHaveLength(1)
        expect((rejected[0]?.reason as AppError).statusCode).toBe(409)
        expect(await AppDataSource.getRepository(AutoCareRescheduleRequestEntity).countBy({
            requestId: request.id,
            status: AutoCareRescheduleStatus.Pending,
        })).toBe(1)

        const pending = await AppDataSource.getRepository(AutoCareRescheduleRequestEntity).findOneByOrFail({
            requestId: request.id,
            status: AutoCareRescheduleStatus.Pending,
        })
        const decisions = await Promise.all([
            decideAutoCareServiceReschedule(client, request.id, pending.id, 'accept'),
            decideAutoCareServiceReschedule(client, request.id, pending.id, 'accept'),
        ])
        expect(decisions).toHaveLength(2)
        expect(new Date(decisions[0]?.preferredAt ?? '').getTime()).toBe(pending.proposedAt.getTime())
        expect(new Date(decisions[1]?.preferredAt ?? '').getTime()).toBe(pending.proposedAt.getTime())
        expect(await AppDataSource.getRepository(AutoCareRescheduleRequestEntity).countBy({
            requestId: request.id,
            status: AutoCareRescheduleStatus.Accepted,
        })).toBe(1)

        const staleProposalTime = new Date(Date.now() + 17 * 24 * 60 * 60 * 1_000)
        staleProposalTime.setUTCHours(11, 0, 0, 0)
        const staleProposal = await requestAutoCareServiceReschedule(owner, request.id, { proposedAt: staleProposalTime.toISOString() })
        await decideAutoCareServiceReschedule(client, request.id, staleProposal.id, 'reject')
        const currentProposalTime = new Date(Date.now() + 18 * 24 * 60 * 60 * 1_000)
        currentProposalTime.setUTCHours(12, 0, 0, 0)
        const currentProposal = await requestAutoCareServiceReschedule(owner, request.id, { proposedAt: currentProposalTime.toISOString() })
        await expect(decideAutoCareServiceReschedule(client, request.id, staleProposal.id, 'accept')).rejects.toMatchObject({ statusCode: 409 })
        expect(await AppDataSource.getRepository(AutoCareRescheduleRequestEntity).findOneByOrFail({ id: currentProposal.id })).toMatchObject({ status: AutoCareRescheduleStatus.Pending })
        await cancelAutoCareServiceRequest(client, request.id)
        expect(await AppDataSource.getRepository(AutoCareRescheduleRequestEntity).findOneByOrFail({ id: currentProposal.id })).toMatchObject({
            status: AutoCareRescheduleStatus.Rejected,
            resolvedById: client.id,
        })
    })

    it('expires a quote, reopens the request and blocks late acceptance', async () => {
        offering.bookingMode = AutomotiveBookingMode.Request
        offering.requiredResourceTypes = []
        offering.requiredResourceIds = []
        await AppDataSource.getRepository(AutomotiveServiceOfferingEntity).save(offering)

        const preferredAt = new Date(Date.now() + 20 * 24 * 60 * 60 * 1_000)
        preferredAt.setUTCHours(10, 0, 0, 0)
        const request = await createAutoCareServiceRequest(client, {
            providerId: provider.id,
            locationId: location.id,
            offeringId: offering.id,
            preferredAt: preferredAt.toISOString(),
            contactSnapshot: { name: client.name, phone: '+10000000000' },
            note: 'Quote expiry flow',
            idempotencyKey: `quote-expiry-${suffix}`,
        })
        createdRequestIds.push(request.id)
        const quoted = await createAutoCareServiceQuote(owner, request.id, {
            amountMinor: 250_000,
            currencyCode: 'RUB',
            validUntil: new Date(Date.now() + 60 * 60 * 1_000).toISOString(),
            priceLocked: true,
        })
        const quoteId = quoted.quoteHistory.at(-1)?.id
        expect(quoteId).toBeTruthy()
        await AppDataSource.getRepository(AutoCareServiceQuoteEntity).update(
            { id: quoteId! },
            { validUntil: new Date(Date.now() - 1_000) },
        )

        const expiry = await expireAutoCareServiceQuotes(new Date(), 10)
        expect(expiry).toEqual({ expired: 1, requestsReopened: 1 })
        const persistedQuote = await AppDataSource.getRepository(AutoCareServiceQuoteEntity).findOneByOrFail({ id: quoteId! })
        const persistedRequest = await AppDataSource.getRepository(ServiceRequestEntity).findOneByOrFail({ id: request.id })
        expect(persistedQuote.status).toBe(AutoCareQuoteStatus.Expired)
        expect(persistedRequest.status).toBe(ServiceRequestStatus.AwaitingReply)
        await expect(acceptAutoCareServiceQuote(client, request.id)).rejects.toMatchObject({ statusCode: 409 })

        const requoted = await createAutoCareServiceQuote(owner, request.id, {
            amountMinor: 260_000,
            currencyCode: 'RUB',
            validUntil: new Date(Date.now() + 2 * 60 * 60 * 1_000).toISOString(),
            priceLocked: true,
        })
        expect(requoted.status).toBe(ServiceRequestStatus.EstimateShared)
        expect(requoted.quote?.status).toBe(AutoCareQuoteStatus.Pending)
        expect(requoted.quoteHistory.map((quote) => quote.status)).toEqual([
            AutoCareQuoteStatus.Expired,
            AutoCareQuoteStatus.Pending,
        ])
    })

    it('keeps the current quote visible and rejects a stale decision after 51 revisions', async () => {
        const preferredAt = new Date(Date.now() + 40 * 24 * 60 * 60 * 1_000)
        preferredAt.setUTCHours(12, 0, 0, 0)
        const request = await createAutoCareServiceRequest(client, {
            providerId: provider.id,
            locationId: location.id,
            offeringId: offering.id,
            preferredAt: preferredAt.toISOString(),
            contactSnapshot: { name: client.name, phone: '+10000000000' },
            note: 'Long quote history',
            idempotencyKey: `quote-history-${suffix}`,
        })
        createdRequestIds.push(request.id)
        const first = await createAutoCareServiceQuote(owner, request.id, {
            amountMinor: 100_001,
            currencyCode: 'RUB',
            priceLocked: true,
        })
        const firstQuote = first.quoteHistory.at(-1)!
        const quoteRepository = AppDataSource.getRepository(AutoCareServiceQuoteEntity)
        await quoteRepository.update({ id: firstQuote.id }, { status: AutoCareQuoteStatus.Superseded })
        const persistedRequest = await AppDataSource.getRepository(ServiceRequestEntity).findOneByOrFail({ id: request.id })
        const baseSnapshot = persistedRequest.estimateSnapshot!
        const revisions = await quoteRepository.save(Array.from({ length: 50 }, (_, index) => {
            const version = index + 2
            const amountMinor = 100_000 + version
            return quoteRepository.create({
                requestId: request.id,
                providerId: provider.id,
                version,
                amountMinor,
                currencyCode: 'RUB',
                snapshot: { ...baseSnapshot, amountMinor, subtotalMinor: amountMinor },
                validUntil: null,
                status: version === 51 ? AutoCareQuoteStatus.Pending : AutoCareQuoteStatus.Superseded,
            })
        }))
        persistedRequest.estimateSnapshot = { ...baseSnapshot, amountMinor: 100_051, subtotalMinor: 100_051 }
        await AppDataSource.getRepository(ServiceRequestEntity).save(persistedRequest)

        const hydrated = await getAutoCareServiceRequest(client, request.id)
        expect(hydrated.quoteHistory).toHaveLength(50)
        expect(hydrated.quoteHistory[0]?.version).toBe(2)
        expect(hydrated.quoteHistory.at(-1)).toMatchObject({ version: 51, id: revisions.at(-1)?.id, status: AutoCareQuoteStatus.Pending })
        expect(hydrated.quote).toMatchObject({ amountMinor: 100_051, status: AutoCareQuoteStatus.Pending })
        await expect(acceptAutoCareServiceQuote(client, request.id, {
            quoteId: firstQuote.id,
            quoteVersion: firstQuote.version,
        })).rejects.toMatchObject({ statusCode: 409 })
        expect((await AppDataSource.getRepository(ServiceRequestEntity).findOneByOrFail({ id: request.id })).status).toBe(ServiceRequestStatus.EstimateShared)
    })

    it('enqueues one notification per quote revision and deduplicates its retry', async () => {
        const preferredAt = new Date(Date.now() + 42 * 24 * 60 * 60 * 1_000)
        preferredAt.setUTCHours(14, 0, 0, 0)
        const request = await createAutoCareServiceRequest(client, {
            providerId: provider.id,
            locationId: location.id,
            offeringId: offering.id,
            preferredAt: preferredAt.toISOString(),
            contactSnapshot: { name: client.name, phone: '+10000000000' },
            note: 'Quote notification revisions',
            idempotencyKey: `quote-notification-${suffix}`,
        })
        createdRequestIds.push(request.id)
        const first = await createAutoCareServiceQuote(owner, request.id, { amountMinor: 120_000, currencyCode: 'RUB' })
        const second = await createAutoCareServiceQuote(owner, request.id, { amountMinor: 125_000, currencyCode: 'RUB' })
        const firstQuote = first.quoteHistory.at(-1)!
        const secondQuote = second.quoteHistory.at(-1)!
        const key = (quoteId: string) => `notification:autocare:${request.id}:estimate-shared:${quoteId}:${client.id}`
        const outboxRepository = AppDataSource.getRepository(OutboxEventEntity)
        expect(await outboxRepository.countBy({ idempotencyKey: key(firstQuote.id) })).toBe(1)
        expect(await outboxRepository.countBy({ idempotencyKey: key(secondQuote.id) })).toBe(1)

        await AppDataSource.transaction((manager) => notifyAutoCareParticipant({
            userId: client.id,
            requestId: request.id,
            event: 'estimate-shared',
            eventIdentity: secondQuote.id,
            role: 'client',
            title: 'Сервис прислал предварительную смету',
            message: 'Повторная постановка одной версии',
        }, manager))
        expect(await outboxRepository.countBy({ idempotencyKey: key(secondQuote.id) })).toBe(1)
    })

    it('makes repeated quote acceptance idempotent and preserves the accepted price', async () => {
        const preferredAt = new Date(Date.now() + 21 * 24 * 60 * 60 * 1_000)
        preferredAt.setUTCHours(11, 0, 0, 0)
        const request = await createAutoCareServiceRequest(client, {
            providerId: provider.id,
            locationId: location.id,
            offeringId: offering.id,
            preferredAt: preferredAt.toISOString(),
            contactSnapshot: { name: client.name, phone: '+10000000000' },
            note: 'Repeated quote acceptance',
            idempotencyKey: `quote-repeat-${suffix}`,
        })
        createdRequestIds.push(request.id)
        const quoted = await createAutoCareServiceQuote(owner, request.id, {
            amountMinor: 275_000,
            currencyCode: 'RUB',
            validUntil: new Date(Date.now() + 60 * 60 * 1_000).toISOString(),
            priceLocked: true,
        })
        const [first, repeated] = await Promise.all([
            acceptAutoCareServiceQuote(client, request.id),
            acceptAutoCareServiceQuote(client, request.id),
        ])
        expect(first.status).toBe(ServiceRequestStatus.Accepted)
        expect(repeated.status).toBe(ServiceRequestStatus.Accepted)
        expect(first.acceptedQuoteVersion).toBe(quoted.quoteHistory.at(-1)?.version)
        expect(repeated.booking?.amountMinor).toBe(275_000)
        expect(await AppDataSource.getRepository(AutoCareServiceQuoteEntity).countBy({ requestId: request.id, status: AutoCareQuoteStatus.Accepted })).toBe(1)
    })

    it('serializes concurrent accept and decline to one quote decision', async () => {
        const preferredAt = new Date(Date.now() + 22 * 24 * 60 * 60 * 1_000)
        preferredAt.setUTCHours(12, 0, 0, 0)
        const request = await createAutoCareServiceRequest(client, {
            providerId: provider.id,
            locationId: location.id,
            offeringId: offering.id,
            preferredAt: preferredAt.toISOString(),
            contactSnapshot: { name: client.name, phone: '+10000000000' },
            note: 'Quote decision race',
            idempotencyKey: `quote-race-${suffix}`,
        })
        createdRequestIds.push(request.id)
        await createAutoCareServiceQuote(owner, request.id, {
            amountMinor: 285_000,
            currencyCode: 'RUB',
            validUntil: new Date(Date.now() + 60 * 60 * 1_000).toISOString(),
        })
        const results = await Promise.allSettled([
            acceptAutoCareServiceQuote(client, request.id),
            declineAutoCareServiceQuote(client, request.id),
        ])
        expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1)
        const rejected = results.find((result): result is PromiseRejectedResult => result.status === 'rejected')
        expect(rejected).toBeDefined()
        expect((rejected?.reason as AppError).statusCode).toBe(409)
        expect(await AppDataSource.getRepository(AutoCareServiceQuoteEntity).countBy({ requestId: request.id, status: AutoCareQuoteStatus.Pending })).toBe(0)
    })

    it('updates the immutable booking schedule when an accepted quote is rescheduled', async () => {
        const preferredAt = new Date(Date.now() + 23 * 24 * 60 * 60 * 1_000)
        preferredAt.setUTCHours(13, 0, 0, 0)
        const request = await createAutoCareServiceRequest(client, {
            providerId: provider.id,
            locationId: location.id,
            offeringId: offering.id,
            preferredAt: preferredAt.toISOString(),
            contactSnapshot: { name: client.name, phone: '+10000000000' },
            note: 'Accepted booking reschedule',
            idempotencyKey: `quote-reschedule-${suffix}`,
        })
        createdRequestIds.push(request.id)
        await createAutoCareServiceQuote(owner, request.id, {
            amountMinor: 295_000,
            currencyCode: 'RUB',
            validUntil: new Date(Date.now() + 60 * 60 * 1_000).toISOString(),
        })
        await acceptAutoCareServiceQuote(client, request.id)
        const proposedAt = new Date(Date.now() + 24 * 24 * 60 * 60 * 1_000)
        proposedAt.setUTCHours(14, 0, 0, 0)
        const reschedule = await requestAutoCareServiceReschedule(owner, request.id, { proposedAt: proposedAt.toISOString() })
        const updated = await decideAutoCareServiceReschedule(client, request.id, reschedule.id, 'accept')
        expect(updated.preferredAt).toBe(proposedAt.toISOString())
        expect(updated.booking?.scheduledAt).toBe(proposedAt.toISOString())
    })

    it('makes concurrent client cancellation retries idempotent', async () => {
        const requestRepository = AppDataSource.getRepository(ServiceRequestEntity)
        const request = await requestRepository.save(requestRepository.create({
            clientId: client.id,
            providerId: provider.id,
            locationId: location.id,
            definitionId: definition.id,
            offeringId: offering.id,
            offeringSnapshot: null,
            vehicleSnapshot: null,
            contactSnapshot: { name: client.name, phone: '+10000000000' },
            preferredAt: null,
            note: 'Cancellation race',
            idempotencyKey: null,
            status: ServiceRequestStatus.AwaitingReply,
            clientConfirmedAt: null,
            providerConfirmedAt: null,
        }))
        createdRequestIds.push(request.id)

        const results = await Promise.all([
            cancelAutoCareServiceRequest(client, request.id, 'client retry'),
            cancelAutoCareServiceRequest(client, request.id, 'client retry'),
        ])
        expect(results).toHaveLength(2)
        expect(results[0]?.status).toBe(ServiceRequestStatus.Cancelled)
        expect(results[1]?.status).toBe(ServiceRequestStatus.Cancelled)
        expect(await AppDataSource.getRepository(AutoCareRepairEventEntity).countBy({ requestId: request.id, eventType: 'cancelled' })).toBe(1)
    })

    it('serializes a no-show and completion race to one terminal outcome', async () => {
        const requestRepository = AppDataSource.getRepository(ServiceRequestEntity)
        const preferredAt = new Date(Date.now() - 60 * 60 * 1_000)
        const request = await requestRepository.save(requestRepository.create({
            clientId: client.id,
            providerId: provider.id,
            locationId: location.id,
            definitionId: definition.id,
            offeringId: offering.id,
            offeringSnapshot: {
                serviceSlug: definition.slug,
                serviceLabels: definition.labels,
                description: null,
                priceFromMinor: offering.priceFromMinor,
                priceToMinor: null,
                currencyCode: offering.currencyCode,
                durationMinutes: offering.durationMinutes,
                inclusions: [],
                warrantyText: null,
                priceType: definition.priceType,
                bookingMode: offering.bookingMode,
            },
            vehicleSnapshot: null,
            contactSnapshot: { name: client.name, phone: '+10000000000' },
            preferredAt,
            note: 'Terminal transition race',
            idempotencyKey: null,
            status: ServiceRequestStatus.Accepted,
            clientConfirmedAt: new Date(preferredAt.getTime() - 10 * 60 * 1_000),
            providerConfirmedAt: new Date(preferredAt.getTime() - 5 * 60 * 1_000),
        }))
        createdRequestIds.push(request.id)

        const results = await Promise.allSettled([
            markAutoCareServiceRequestNoShow(owner, request.id, 'client did not arrive'),
            completeAutoCareServiceRequest(owner, request.id, 'completed at the bay'),
        ])
        expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1)
        const rejected = results.find((result): result is PromiseRejectedResult => result.status === 'rejected')
        expect(rejected).toBeDefined()
        expect((rejected?.reason as AppError).statusCode).toBe(409)
        const persisted = await requestRepository.findOneByOrFail({ id: request.id })
        expect([ServiceRequestStatus.NoShow, ServiceRequestStatus.Closed]).toContain(persisted.status)
    })
})

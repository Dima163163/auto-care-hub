import { randomUUID } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { AppDataSource } from '../../database/data-source.js'
import { AutomotiveMarketEntity, AutomotiveServiceLocationEntity } from '../../entities/index.js'
import { getDiscoverySlot } from './autocare-discovery.js'
import { getRecommendedScore } from './autocare-ranking.js'
import { buildDiscoveryPageQuery } from './discovery-page-query.js'
import type { DiscoveryPageResult } from './discovery-page-query.js'
import type { AutoCareDiscoveryQuery } from './autocare.types.js'
import { getAutoCareDiscovery } from './provider-discovery.service.js'
import { getPublicAutoCareReviewSummaries } from './autocare-review-summary.js'

describe('database discovery pagination', () => {
    const marketId = randomUUID()
    const providerId = randomUUID()
    const locationId = randomUUID()
    let market: AutomotiveMarketEntity

    beforeAll(async () => {
        // Template rows can belong to different cities. Keep test geometry
        // explicit so every generated branch lies within its market radius.
        await AppDataSource.query(`INSERT INTO autocare_markets
            SELECT (jsonb_populate_record(NULL::autocare_markets, to_jsonb(market) ||
                jsonb_build_object('id', $1::text, 'cityCode', $1::text, 'launchReady', true,
                    'centerLatitude', 55.7558, 'centerLongitude', 37.6173, 'timezone', 'UTC'))).*
            FROM autocare_markets market
            JOIN autocare_market_countries country ON country.id = market."countryId" AND country.active
            WHERE market."countryCode" = 'RU' ORDER BY market.id LIMIT 1`, [marketId])
        await AppDataSource.query(`INSERT INTO autocare_providers
            SELECT (jsonb_populate_record(NULL::autocare_providers, to_jsonb(provider) ||
                jsonb_build_object('id', $1::text, 'name', 'Discovery SQL fixture', 'status', 'active'))).*
            FROM autocare_providers provider LIMIT 1`, [providerId])
        await AppDataSource.query(`INSERT INTO autocare_service_locations
            SELECT (jsonb_populate_record(NULL::autocare_service_locations, to_jsonb(location) ||
                jsonb_build_object('id', gen_random_uuid(), 'providerId', $1::text, 'marketId', $2::text,
                    'zoneId', NULL, 'timezone', 'UTC', 'weeklySchedule', '{}'::jsonb, 'hours', '08:00–21:00',
                    'latitude', 55.7558, 'longitude', 37.6173,
                    'blackoutDates', '[]'::jsonb))).*
            FROM (SELECT * FROM autocare_service_locations LIMIT 1) location CROSS JOIN generate_series(1, 5005)`, [providerId, marketId])
        await AppDataSource.query(`INSERT INTO autocare_service_offerings
            SELECT (jsonb_populate_record(NULL::autocare_service_offerings, to_jsonb(offer) ||
                jsonb_build_object('id', gen_random_uuid(), 'locationId', location.id,
                    'priceFromMinor', 110, 'priceToMinor', NULL, 'active', true))).*
            FROM autocare_service_locations location CROSS JOIN (SELECT * FROM autocare_service_offerings LIMIT 1) offer
            WHERE location."providerId" = $1`, [providerId])
        // A branch with two offers must occupy exactly one result row.
        await AppDataSource.query(`INSERT INTO autocare_service_locations
            SELECT (jsonb_populate_record(NULL::autocare_service_locations, to_jsonb(location) ||
                jsonb_build_object('id', $1::text))).*
            FROM autocare_service_locations location WHERE "providerId" = $2 LIMIT 1`, [locationId, providerId])
        await AppDataSource.query(`INSERT INTO autocare_service_offerings
            SELECT (jsonb_populate_record(NULL::autocare_service_offerings, to_jsonb(offer) ||
                jsonb_build_object('id', gen_random_uuid(), 'locationId', $1::text,
                    'priceFromMinor', 900, 'priceToMinor', NULL, 'active', true))).*
            FROM (SELECT DISTINCT ON ("definitionId") * FROM autocare_service_offerings ORDER BY "definitionId", id LIMIT 2) offer`, [locationId])
        await AppDataSource.query('ANALYZE autocare_service_locations')
        await AppDataSource.query('ANALYZE autocare_service_offerings')
        market = await AppDataSource.getRepository(AutomotiveMarketEntity).findOneByOrFail({ id: marketId })
    }, 30_000)

    afterAll(async () => {
        await AppDataSource.query('DELETE FROM autocare_service_offerings WHERE "locationId" IN (SELECT id FROM autocare_service_locations WHERE "providerId" = $1)', [providerId])
        await AppDataSource.query('DELETE FROM autocare_service_locations WHERE "providerId" = $1', [providerId])
        await AppDataSource.query('DELETE FROM autocare_provider_daily_metrics WHERE "providerId" = $1', [providerId])
        await AppDataSource.query('DELETE FROM autocare_providers WHERE id = $1', [providerId])
        await AppDataSource.query('DELETE FROM autocare_markets WHERE id = $1', [marketId])
    })

    async function page(input: AutoCareDiscoveryQuery, cursor = null as Parameters<typeof buildDiscoveryPageQuery>[3], now?: Date) {
        const query = buildDiscoveryPageQuery(input, market, null, cursor, now)
        const [result] = await AppDataSource.query<DiscoveryPageResult[]>(query.sql, query.parameters)
        return result!
    }

    it.each(['recommended', 'price_asc', 'rating_desc', 'distance_asc'] as const)(
        'pages %s beyond 5000 branches without duplicate or missing ties',
        async (sort) => {
            const first = await page({ sort, limit: 50 })
            expect(first.totalCount).toBe('5006')
            expect(first.items).toHaveLength(51)
            const second = await page({ sort, limit: 50 }, first.items[49]!)
            expect(second.items[0]?.locationId).toBe(first.items[50]?.locationId)
            expect(new Set([...first.items.slice(0, 50), ...second.items.slice(0, 50)].map((row) => row.locationId)).size).toBe(100)
            const last = await page({ sort, limit: 50 }, {
                ...first.items[0]!, primary: sort === 'recommended' || sort === 'rating_desc' ? -1 : Number.MAX_SAFE_INTEGER,
            })
            expect(last.items).toHaveLength(0)
            expect(last.totalCount).toBe('5006')
        },
    )

    it('selects a matching branch beyond the old candidate bound and keeps decimal price boundaries', async () => {
        const result = await page({ minPrice: 8, maxPrice: 10, limit: 20 })
        expect(result.totalCount).toBe('1')
        expect(result.items.map((item) => item.locationId)).toEqual([locationId])
        expect((await page({ minPrice: 1.1, maxPrice: 1.1 })).totalCount).toBe('5005')
    })

    it('reaches the final page beyond the previous 5000-row boundary', async () => {
        const [boundary] = await AppDataSource.query<Array<{ id: string }>>(
            'SELECT id FROM autocare_service_locations WHERE "providerId" = $1 AND id <> $2 ORDER BY id OFFSET 4999 LIMIT 1',
            [providerId, locationId],
        )
        const result = await page({ sort: 'price_asc', limit: 50 }, {
            primary: 110, secondary: 0, providerId, locationId: boundary!.id,
        })
        expect(result.totalCount).toBe('5006')
        expect(result.items).toHaveLength(6)
        expect(new Set(result.items.map((row) => row.locationId)).size).toBe(6)
        expect(result.items.at(-1)?.locationId).toBe(locationId)
    })

    it('uses the same recommendation formula as the application', async () => {
        const result = await page({ limit: 1 })
        const item = result.items[0]!
        expect(item.primary).toBeCloseTo(getRecommendedScore({
            rating: item.rating, reviewCount: item.reviewCount,
            trustScore: Number(item.provider.trustScore), verified: item.provider.verified,
            distanceKm: item.distanceKm, serviceRelevance: 1, vehicleRelevance: 1,
            availabilityScore: 0.25, priceCompleteness: item.offer.priceToMinor !== null ? 1
                : item.offer.inclusions.length > 0 || Boolean(item.offer.description) ? 0.75 : 0.5,
        }), 10)
    })

    it('filters business hours before counting and preserves totals on an empty page', async () => {
        expect((await page({ availableToday: true }, null, new Date('2026-11-28T10:00:00Z'))).totalCount).toBe('5006')
        const closed = await page({ availableToday: true }, null, new Date('2026-11-28T22:00:00Z'))
        expect(closed).toEqual({ totalCount: '0', items: [] })
    })

    it('matches schedule fallback, local blackouts and DST through the SQL filter', async () => {
        for (const scenario of [
            { timezone: 'Europe/Berlin', hours: '08:00–21:00', weeklySchedule: {}, blackoutDates: [], now: '2026-10-25T20:00:00Z' },
            { timezone: 'Europe/Berlin', hours: '08:00–21:00', weeklySchedule: { sun: { open: '08:00', close: '21:00', closed: true } }, blackoutDates: [], now: '2026-10-25T10:00:00Z' },
            { timezone: 'Europe/Samara', hours: '08:00–21:00', weeklySchedule: {}, blackoutDates: ['2026-11-29'], now: '2026-11-28T21:30:00Z' },
            { timezone: 'Invalid/Zone', hours: 'legacy hours', weeklySchedule: {}, blackoutDates: [], now: '2026-11-28T10:00:00Z' },
        ]) {
            await AppDataSource.query(`UPDATE autocare_service_locations
                SET timezone=$2, hours=$3, "weeklySchedule"=$4::jsonb, "blackoutDates"=$5::date[] WHERE id=$1`,
            [locationId, scenario.timezone, scenario.hours, JSON.stringify(scenario.weeklySchedule), scenario.blackoutDates])
            const location = await AppDataSource.getRepository(AutomotiveServiceLocationEntity).findOneByOrFail({ id: locationId })
            expect(location.blackoutDates).toEqual(scenario.blackoutDates)
            const now = new Date(scenario.now)
            const expected = getDiscoverySlot(location, market, now).availableToday
            const result = await page({ minPrice: 8, availableToday: true }, null, now)
            expect(Number(result.totalCount), JSON.stringify(scenario)).toBe(expected ? 1 : 0)
        }
    })

    it('uses the bounded SQL page through the public service entry point', async () => {
        const first = await getAutoCareDiscovery({ marketId, limit: 2, minPrice: 1.1, maxPrice: 1.1 })
        expect(first.totalCount).toBe(5005)
        expect(first.totalCountIsLowerBound).toBe(false)
        expect(first.items).toHaveLength(2)
        const second = await getAutoCareDiscovery({ marketId, limit: 2, minPrice: 1.1, maxPrice: 1.1, cursor: first.nextCursor! })
        expect(second.items).toHaveLength(2)
        expect(second.items[0]?.provider.location.id).not.toBe(first.items[0]?.provider.location.id)
    })

    it('keeps public review aggregates consistent and filters by verified rating', async () => {
        const requestIds = [randomUUID(), randomUUID(), randomUUID()]
        try {
            for (const [index, id] of requestIds.entries()) {
                await AppDataSource.query(`INSERT INTO autocare_service_requests
                    (id, "clientId", "providerId", "locationId", "definitionId", status, "clientConfirmedAt", "providerConfirmedAt")
                    SELECT $1, (SELECT id FROM users LIMIT 1), $2, $3, "definitionId", 'closed', now(), now()
                    FROM autocare_service_offerings WHERE "locationId" = $3 LIMIT 1`, [id, providerId, locationId])
                await AppDataSource.query(`INSERT INTO autocare_reviews
                    ("providerId", "serviceRequestId", "authorName", "vehicleLabel", rating, text, "verifiedVisit", status)
                    VALUES ($1, $2, 'Synthetic client', 'Synthetic car', $3, 'Synthetic review', $4, 'approved')`,
                [providerId, id, index === 0 ? 4 : index === 1 ? 5 : 1, index < 2])
            }
            const summaries = await getPublicAutoCareReviewSummaries([providerId])
            const result = await page({ sort: 'rating_desc', minRating: 4.5, limit: 1 })
            expect(result.items[0]).toMatchObject({ ...summaries.get(providerId), rating: 4.5, reviewCount: 2 })
            expect(result.totalCount).toBe('5006')
            expect((await page({ minRating: 4.6 })).totalCount).toBe('0')
        } finally {
            await AppDataSource.query('DELETE FROM autocare_reviews WHERE "serviceRequestId" = ANY($1::uuid[])', [requestIds])
            await AppDataSource.query('DELETE FROM autocare_service_requests WHERE id = ANY($1::uuid[])', [requestIds])
        }
    })
})

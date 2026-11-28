import { buildDiscoveryPageQuery } from './discovery-page-query.js'
import type { DiscoveryCursorValues, DiscoveryPageResult } from './discovery-page-query.js'
import { AppDataSource } from '../../database/data-source.js'
import { AutomotiveMarketEntity } from '../../entities/index.js'
import { AppError } from '../../shared/errors/app-error.js'
import { ERROR_CODES } from '../../shared/errors/error-codes.js'
import { decodeCursor, encodeCursor, getCursorLimit } from '../../shared/http/cursor-pagination.js'
import { isRolloutEnabled } from './rollout-controls.js'
import { env } from '../../config/env.js'
import { recordAutoCareProviderDiscoveryImpressions } from './autocare-analytics.service.js'
import { getDiscoveryCache, getDiscoveryCacheKey, setDiscoveryCache } from './discovery-cache.js'
import { getAutoCareTrustRollout } from '../admin/super-admin-trust-policy.service.js'
import { toDiscoveryResponse } from './autocare.mappers.js'
import { normalizeAutoCareDiscoveryQuery } from './discovery-input-policy.js'
import type { AutoCareDiscoveryQuery, AutoCareDiscoveryResponse } from './autocare.types.js'
import { findMarket, findServiceDefinition, getPublicAutoCareMarketIds } from './public-market-access.service.js'

export async function getAutoCareDiscovery(input: AutoCareDiscoveryQuery): Promise<AutoCareDiscoveryResponse> {
    const normalizedInput = normalizeAutoCareDiscoveryQuery(input)
    if (!normalizedInput) throw new AppError({ statusCode: 422, code: ERROR_CODES.ValidationError, message: 'Discovery query is invalid.' })
    input = normalizedInput
    const limit = getCursorLimit(input.limit)
    const sort = input.sort ?? 'recommended'
    const cursor = input.cursor ? decodeCursor(input.cursor, ['sort', 'primary', 'secondary', 'providerId', 'locationId']) : null
    if (cursor && cursor.sort !== sort) {
        throw new AppError({ statusCode: 400, code: ERROR_CODES.BadRequest, message: 'Cursor does not match the selected sort.' })
    }
    const cursorValues: DiscoveryCursorValues | null = cursor
        ? { primary: Number(cursor.primary), secondary: Number(cursor.secondary), providerId: cursor.providerId ?? '', locationId: cursor.locationId ?? '' }
        : null
    if (cursorValues && (!cursorValues.providerId || !cursorValues.locationId || !Number.isFinite(cursorValues.primary) || !Number.isFinite(cursorValues.secondary))) {
        throw new AppError({ statusCode: 400, code: ERROR_CODES.BadRequest, message: 'Cursor is invalid or expired.' })
    }
    // An omitted service is an intentional unscoped discovery request. Do not
    // silently replace it with the first catalog definition: that would hide
    // providers which only publish other services. The representative offer
    // is selected after the location query below.
    const definition = input.serviceId ? await findServiceDefinition(input.serviceId) : null
    if (input.serviceId && !definition) return emptyAutoCareDiscoveryResponse()
    const market = input.marketId ? await findMarket(input.marketId) : null
    const launchReadyMarkets = await AppDataSource.getRepository(AutomotiveMarketEntity).find({
        where: { launchReady: true },
        select: { id: true, countryId: true, countryCode: true, launchReady: true },
    })
    const publicMarketIds = await getPublicAutoCareMarketIds(launchReadyMarkets)
    const launchReadyMarketIds = [...publicMarketIds].sort()
    const launchReadyMarketIdSet = new Set(launchReadyMarketIds)
    // A selected market is a hard scope. Unknown/unlaunched markets return a
    // safe empty response; unscoped discovery remains limited to launch-ready
    // markets in the database predicate below.
    if (launchReadyMarketIds.length === 0 || (input.marketId && (!market || !launchReadyMarketIdSet.has(market.id)))) {
        return emptyAutoCareDiscoveryResponse()
    }
    const cacheEnabled = env.nodeEnv !== 'test'
    const cacheKey = cacheEnabled
        ? `${getDiscoveryCacheKey(input)}&launchReadyMarkets=${launchReadyMarketIds.join(',')}`
        : null
    const cachedResponse = cacheKey ? getDiscoveryCache(cacheKey) : null
    if (cachedResponse) {
        void recordAutoCareProviderDiscoveryImpressions(cachedResponse.items.map((item) => item.provider.id))
        return cachedResponse
    }
    if (input.priceType && definition && definition.priceType !== input.priceType) return emptyAutoCareDiscoveryResponse()
    const query = buildDiscoveryPageQuery(input, market, definition?.id ?? null, cursorValues)
    const [result] = await AppDataSource.query<DiscoveryPageResult[]>(query.sql, query.parameters)
    const rows = result?.items ?? []
    const page = rows.slice(0, limit)
    const totalCount = Number(result?.totalCount ?? 0)
    if (page.length === 0) return { ...emptyAutoCareDiscoveryResponse(), totalCount }

    const trustRollout = await getAutoCareTrustRollout()
    const items = page.map((row) => toDiscoveryResponse({
        provider: row.provider, location: row.location, offer: row.offer, definition: row.definition,
        distanceKm: row.distanceKm, nextSlot: null, rating: row.rating, reviewCount: row.reviewCount,
        trustEnabled: isRolloutEnabled(trustRollout, {
            marketId: market?.id ?? null, subjectKey: row.providerId,
        }),
    }))
    const lastRow = page.at(-1)
    void recordAutoCareProviderDiscoveryImpressions(items.map((item) => item.provider.id))
    const response = {
        items, totalCount, totalCountIsLowerBound: false,
        nextCursor: rows.length > limit && lastRow
            ? encodeCursor({ sort, primary: String(lastRow.primary), secondary: String(lastRow.secondary), providerId: lastRow.providerId, locationId: lastRow.locationId })
            : null,
    }
    if (cacheKey) setDiscoveryCache(cacheKey, response)
    return response
}

function emptyAutoCareDiscoveryResponse(): AutoCareDiscoveryResponse {
    return { items: [], nextCursor: null, totalCount: 0, totalCountIsLowerBound: false }
}

import type { AutomotiveMarketEntity, AutomotiveProviderEntity, AutomotiveServiceLocationEntity, AutomotiveServiceOfferingEntity, AutomotiveServiceDefinitionEntity } from '../../entities/index.js'
import type { AutoCareDiscoveryQuery } from './autocare.types.js'
import { ENABLED_AUTOCARE_COUNTRY_CODES } from '../../config/enabled-market-countries.js'
import { getBoundingBox } from './discovery-geo.js'

export type DiscoveryCursorValues = {
    primary: number
    secondary: number
    providerId: string
    locationId: string
}

export type DiscoveryPageItem = DiscoveryCursorValues & {
    offerId: string
    provider: AutomotiveProviderEntity
    location: AutomotiveServiceLocationEntity
    offer: AutomotiveServiceOfferingEntity
    definition: AutomotiveServiceDefinitionEntity
    rating: number
    reviewCount: number
    distanceKm: number
}

export type DiscoveryPageResult = { totalCount: string; items: DiscoveryPageItem[] }

/** Select complete matching branches before the cursor, then hydrate at most limit + 1 result rows. */
export function buildDiscoveryPageQuery(
    input: AutoCareDiscoveryQuery,
    market: AutomotiveMarketEntity | null,
    definitionId: string | null,
    cursor: DiscoveryCursorValues | null,
    now = new Date(),
) {
    const parameters: unknown[] = []
    const bind = (value: unknown) => { parameters.push(value); return `$${parameters.length}` }
    const countries = bind([...ENABLED_AUTOCARE_COUNTRY_CODES])
    const filters = ['provider.status = \'active\'', 'market."launchReady"', 'country.active', `market."countryCode" = ANY(${countries}::text[])`]
    const offerFilters = ['offer."locationId" = location.id', 'offer.active']
    if (definitionId) offerFilters.push(`offer."definitionId" = ${bind(definitionId)}::uuid`)
    if (input.minPrice !== undefined) offerFilters.push(`offer."priceFromMinor" / 100.0 >= ${bind(input.minPrice)}`)
    if (input.maxPrice !== undefined) offerFilters.push(`offer."priceFromMinor" / 100.0 <= ${bind(input.maxPrice)}`)
    if (input.priceType) offerFilters.push(`definition."priceType" = ${bind(input.priceType)}`)
    if (input.warrantyOnly) offerFilters.push("coalesce(offer.\"warrantyText\", '') <> ''")
    if (input.inclusion) offerFilters.push(`EXISTS (SELECT 1 FROM jsonb_array_elements_text(offer.inclusions) value WHERE strpos(lower(value), lower(${bind(input.inclusion)})) > 0)`)
    if (market) filters.push(`location."marketId" = ${bind(market.id)}::uuid`)
    if (input.zoneId) filters.push(`location."zoneId" = ${bind(input.zoneId)}::uuid`)
    if (input.providerName) filters.push(`strpos(lower(provider.name), lower(${bind(input.providerName)})) > 0`)
    if (input.verifiedOnly) filters.push('provider.verified')
    if (input.hasBonus) filters.push("coalesce(provider.\"bonusSummary\", '') <> ''")
    if (input.brandId) filters.push(`(provider."isMultibrand" OR provider."brandSpecializations" @> ARRAY[${bind(input.brandId)}]::text[])`)

    let distance = '0::double precision'
    if (market) {
        const latitude = Number(market.centerLatitude ?? 55.7558)
        const longitude = Number(market.centerLongitude ?? 37.6173)
        const box = getBoundingBox(latitude, longitude, input.radiusKm ?? 25)
        filters.push(`location.latitude BETWEEN ${bind(box.minLatitude)} AND ${bind(box.maxLatitude)}`)
        filters.push(`location.longitude BETWEEN ${bind(box.minLongitude)} AND ${bind(box.maxLongitude)}`)
        const lat = bind(latitude)
        const lng = bind(longitude)
        const radius = bind(input.radiusKm ?? 25)
        // Preserve both existing geographic predicates and the displayed planar distance.
        filters.push(`6371 * acos(least(1, greatest(-1, cos(radians(${lat}::double precision)) * cos(radians(location.latitude::double precision)) * cos(radians(location.longitude::double precision) - radians(${lng}::double precision)) + sin(radians(${lat}::double precision)) * sin(radians(location.latitude::double precision))))) <= ${radius}`)
        distance = `sqrt(power((location.latitude::double precision - ${lat}) * 111, 2) + power((location.longitude::double precision - ${lng}) * 111 * cos(radians(${lat}::double precision)), 2))`
        filters.push(`${distance} <= ${radius}`)
    }

    let scheduleJoins = ''
    let availabilityFilter = 'true'
    let scheduleColumns = ''
    if (input.availableToday) {
        scheduleColumns = ', location.timezone, location.hours, location."weeklySchedule", location."blackoutDates"'
        // Mirror getDiscoverySlot, including legacy hours, timezone fallback and blackouts.
        const instant = bind(now.toISOString())
        const marketTimezone = market ? bind(market.timezone) : "'UTC'"
        scheduleJoins = `CROSS JOIN timezones
        CROSS JOIN LATERAL (
            SELECT ${instant}::timestamptz AT TIME ZONE coalesce(
                timezones.names ->> location.timezone, timezones.names ->> ${marketTimezone}, 'UTC') AS local_now
        ) clock
        CROSS JOIN LATERAL (
            SELECT location."weeklySchedule" -> (ARRAY['sun','mon','tue','wed','thu','fri','sat'])[extract(dow FROM clock.local_now)::int + 1] AS day,
                regexp_match(location.hours, '([0-9]{1,2}):([0-9]{2})[[:space:]]*[–-][[:space:]]*([0-9]{1,2}):([0-9]{2})') AS legacy
        ) schedule
        CROSS JOIN LATERAL (
            SELECT CASE WHEN schedule.day IS NOT NULL AND schedule.day <> 'null'::jsonb THEN schedule.day ->> 'close'
                ELSE coalesce(schedule.legacy[3] || ':' || schedule.legacy[4], '21:00') END AS close
        ) closing`
        availabilityFilter = `NOT coalesce((schedule.day ->> 'closed')::boolean, false)
            AND NOT (clock.local_now::date = ANY(location."blackoutDates"))
            AND CASE WHEN closing.close ~ '^([0-9]|[01][0-9]|2[0-3]):[0-5][0-9]$'
                THEN extract(hour FROM clock.local_now) * 60 + extract(minute FROM clock.local_now)
                    < split_part(closing.close, ':', 1)::int * 60 + split_part(closing.close, ':', 2)::int
                ELSE false END`
    }
    const ratingFilter = input.minRating === undefined ? 'true' : `rating >= ${bind(input.minRating)}`
    const sort = input.sort ?? 'recommended'
    const primary = { price_asc: '"priceFromMinor"::double precision', rating_desc: 'rating', distance_asc: '"distanceKm"', recommended: 'score' }[sort]
    const secondary = sort === 'price_asc' || sort === 'distance_asc' ? 'rating' : '"priceFromMinor"::double precision'
    const descending = sort === 'rating_desc' || sort === 'recommended'
    let cursorFilter = 'true'
    if (cursor) {
        const first = bind(cursor.primary)
        const second = bind(cursor.secondary)
        const provider = bind(cursor.providerId)
        const location = bind(cursor.locationId)
        cursorFilter = `("primary" ${descending ? '<' : '>'} ${first}
            OR ("primary" = ${first} AND "secondary" ${descending ? '>' : '<'} ${second})
            OR ("primary" = ${first} AND "secondary" = ${second} AND ("providerId"::text COLLATE "C", "locationId"::text COLLATE "C") > (${provider}::text COLLATE "C", ${location}::text COLLATE "C")))`
    }
    const order = `"primary" ${descending ? 'DESC' : 'ASC'}, "secondary" ${descending ? 'ASC' : 'DESC'}, "providerId"::text COLLATE "C", "locationId"::text COLLATE "C"`
    const pageLimit = bind((input.limit ?? 20) + 1)
    const sql = `WITH timezones AS MATERIALIZED (SELECT jsonb_object_agg(name, name) AS names FROM pg_timezone_names), review_summaries AS (
        SELECT review."providerId", round(avg(review.rating), 1)::double precision AS rating, count(*)::int AS "reviewCount"
        FROM autocare_reviews review
        JOIN autocare_service_requests request ON request.id = review."serviceRequestId" AND request."providerId" = review."providerId"
        JOIN autocare_service_locations visit_location ON visit_location.id = request."locationId"
        JOIN autocare_markets visit_market ON visit_market.id = visit_location."marketId"
        JOIN autocare_market_countries visit_country ON visit_country.id = visit_market."countryId"
        WHERE review.status = 'approved' AND review."verifiedVisit" AND request.status = 'closed'
            AND request."clientConfirmedAt" IS NOT NULL AND request."providerConfirmedAt" IS NOT NULL
            AND visit_market."launchReady" AND visit_country.active AND visit_market."countryCode" = ANY(${countries}::text[])
        GROUP BY review."providerId"
    ), matches AS MATERIALIZED (
        SELECT location.id AS "locationId", provider.id AS "providerId", offer.id AS "offerId",
            offer."priceFromMinor", offer."priceToMinor", offer.inclusions, offer.description,
            provider.verified, provider."trustScore"::double precision,
            coalesce(reviews.rating, 0) AS rating, coalesce(reviews."reviewCount", 0) AS "reviewCount",
            ${distance} AS "distanceKm" ${scheduleColumns}
        FROM autocare_service_locations location
        JOIN autocare_providers provider ON provider.id = location."providerId"
        JOIN autocare_markets market ON market.id = location."marketId"
        JOIN autocare_market_countries country ON country.id = market."countryId"
        JOIN LATERAL (
            SELECT offer.* FROM autocare_service_offerings offer
            JOIN autocare_service_definitions definition ON definition.id = offer."definitionId"
            WHERE ${offerFilters.join(' AND ')}
            ORDER BY offer."priceFromMinor", offer.id LIMIT 1
        ) offer ON true
        LEFT JOIN review_summaries reviews ON reviews."providerId" = provider.id
        WHERE ${filters.join(' AND ')}
    ), eligible AS (
        SELECT location.* FROM matches location ${scheduleJoins} WHERE ${availabilityFilter}
    ), scored AS (
        SELECT *, least(100::double precision, (
            least(5, greatest(0, rating)) / 5 * 45
            + least(100, greatest(0, "trustScore")) / 100 * 25
            + least(1, greatest(0, ln("reviewCount"::double precision + 1) / ln(10::double precision) / 3)) * 15
            + CASE WHEN verified THEN 10 ELSE 0 END
            + least(1, greatest(0, 1 - greatest(0, "distanceKm") / 50)) * 5
        ) * (1 + ((2.25 + CASE WHEN "priceToMinor" IS NOT NULL THEN 1
            WHEN jsonb_array_length(inclusions) > 0 OR coalesce(description, '') <> '' THEN 0.75 ELSE 0.5 END) / 4 - 0.5) * 0.1)) AS score
        FROM eligible WHERE ${ratingFilter}
    ), ranked AS MATERIALIZED (
        SELECT "locationId", "providerId", "offerId", rating, "reviewCount", "distanceKm",
            ${primary} AS "primary", ${secondary} AS "secondary" FROM scored
    ), page AS (
        SELECT * FROM ranked WHERE ${cursorFilter} ORDER BY ${order} LIMIT ${pageLimit}
    )
    SELECT (SELECT count(*) FROM ranked)::text AS "totalCount",
        coalesce((SELECT jsonb_agg(to_jsonb(page) || jsonb_build_object(
            'provider', to_jsonb(provider), 'location', to_jsonb(location),
            'offer', to_jsonb(offer), 'definition', to_jsonb(definition))
            ORDER BY page."primary" ${descending ? 'DESC' : 'ASC'}, page."secondary" ${descending ? 'ASC' : 'DESC'},
                page."providerId"::text COLLATE "C", page."locationId"::text COLLATE "C")
            FROM page JOIN autocare_providers provider ON provider.id = page."providerId"
            JOIN autocare_service_locations location ON location.id = page."locationId"
            JOIN autocare_service_offerings offer ON offer.id = page."offerId"
            JOIN autocare_service_definitions definition ON definition.id = offer."definitionId"), '[]'::jsonb) AS items`
    return { sql, parameters }
}

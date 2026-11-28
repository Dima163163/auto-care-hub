import { z } from 'zod'
import { AppDataSource } from '../../database/data-source.js'
import { ENABLED_AUTOCARE_COUNTRY_CODES } from '../../config/enabled-market-countries.js'

export const publicProviderIndexQuerySchema = z.object({
    cursor: z.string().uuid().optional(),
    limit: z.coerce.number().int().min(1).max(1000).default(1000),
}).strict()

/** Public SEO inventory reads never record discovery impressions or profile opens. */
export async function getPublicProviderIndex(input: z.input<typeof publicProviderIndexQuerySchema>) {
    const { cursor, limit } = publicProviderIndexQuerySchema.parse(input)
    const rows = await AppDataSource.query<Array<{ id: string }>>(`
        SELECT provider.id FROM autocare_providers provider
        WHERE provider.status = 'active' AND ($1::uuid IS NULL OR provider.id > $1::uuid)
            AND EXISTS (
                SELECT 1 FROM autocare_service_locations location
                JOIN autocare_markets market ON market.id = location."marketId"
                JOIN autocare_market_countries country ON country.id = market."countryId"
                WHERE location."providerId" = provider.id
                    AND market."launchReady" AND country.active
                    AND market."countryCode" = ANY($2::text[])
                    AND EXISTS (
                        SELECT 1 FROM autocare_service_offerings offer
                        WHERE offer."locationId" = location.id AND offer.active
                    )
            )
        ORDER BY provider.id LIMIT $3
    `, [cursor ?? null, [...ENABLED_AUTOCARE_COUNTRY_CODES], limit + 1])
    const items = rows.slice(0, limit).map(({ id }) => id)
    return { items, nextCursor: rows.length > limit ? items.at(-1)! : null }
}

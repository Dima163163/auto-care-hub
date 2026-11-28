import type { FastifyInstance } from 'fastify'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { buildApp } from '../../app.js'
import { AppDataSource } from '../../database/data-source.js'

describe('public SEO provider index', () => {
    let app: FastifyInstance
    beforeAll(async () => { app = await buildApp(); await app.ready() })
    afterAll(async () => { await app.close() })

    it('pages unique published providers without recording impressions', async () => {
        const counters = () => AppDataSource.query('SELECT coalesce(sum(impressions),0)::text AS impressions, coalesce(sum("profileOpens"),0)::text AS opens FROM autocare_provider_daily_metrics')
        const before = await counters()
        const ids: string[] = []
        let cursor: string | null = null
        do {
            const response = await request(app.server).get('/v1/seo/providers')
                .query({ limit: 1, ...(cursor ? { cursor } : {}) })
            expect(response.status).toBe(200)
            expect(response.body.items.length).toBeLessThanOrEqual(1)
            ids.push(...response.body.items)
            cursor = response.body.nextCursor
            expect(ids.length).toBeLessThan(100)
        } while (cursor)
        expect(ids.length).toBeGreaterThan(0)
        expect(ids).toEqual([...new Set(ids)].sort())
        expect(await counters()).toEqual(before)
        for (const id of ids) {
            const profile = await request(app.server).get(`/v1/providers/${id}`)
            expect(profile.status).toBe(200)
            expect(profile.body.status).toBe('active')
            expect(profile.body.offers.some((offer: { active: boolean }) => offer.active)).toBe(true)
        }
    })

    it.each([{ cursor: 'invalid' }, { limit: 5001 }, { limit: 0 }, { hidden: true }])(
        'rejects invalid query %j', async (query) => {
            expect((await request(app.server).get('/v1/seo/providers').query(query)).status).toBe(400)
        },
    )
})

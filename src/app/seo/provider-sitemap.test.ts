import { afterEach, describe, expect, it, vi } from 'vitest'
import { getPrerenderProviderIds, getPublicAutoCareProviderIds } from './provider-sitemap'

const first = '11111111-1111-4111-8111-111111111111'
const second = '22222222-2222-4222-8222-222222222222'

afterEach(() => vi.unstubAllGlobals())

describe('SEO provider inventory', () => {
    it('reads the public index across pages without discovery requests', async () => {
        const urls: URL[] = []
        vi.stubGlobal('fetch', vi.fn(async (url: URL) => {
            urls.push(url)
            return Response.json(url.searchParams.has('cursor')
                ? { items: [second], nextCursor: null }
                : { items: [first], nextCursor: first })
        }))
        expect(await getPublicAutoCareProviderIds()).toEqual([first, second])
        expect(urls.map((url) => url.pathname)).toEqual(['/v1/seo/providers', '/v1/seo/providers'])
        expect(urls[1]?.searchParams.get('cursor')).toBe(first)
    })

    it('limits build-time prerendering to explicit unique UUID seeds', () => {
        const fetch = vi.fn()
        vi.stubGlobal('fetch', fetch)
        expect(getPrerenderProviderIds(`${first}, invalid, ${first}, ${second}`)).toEqual([first, second])
        expect(fetch).not.toHaveBeenCalled()
    })

    it.each([503, 429])('rejects an unavailable first page (%s)', async (status) => {
        vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status })))
        await expect(getPublicAutoCareProviderIds()).rejects.toThrow('inventory unavailable')
    })

    it('rejects a failed later page instead of publishing a partial catalog', async () => {
        vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(Response.json({ items: [first], nextCursor: first }))
            .mockRejectedValueOnce(new TypeError('Synthetic network failure')))
        await expect(getPublicAutoCareProviderIds()).rejects.toThrow('Synthetic network failure')
    })

    it.each([
        { items: [], nextCursor: first },
        { items: [first], nextCursor: second },
        { items: ['invalid'], nextCursor: null },
    ])('rejects malformed inventory %j', async (page) => {
        vi.stubGlobal('fetch', vi.fn(async () => Response.json(page)))
        await expect(getPublicAutoCareProviderIds()).rejects.toThrow()
    })

    it('rejects a cursor loop', async () => {
        vi.stubGlobal('fetch', vi.fn(async () => Response.json({ items: [first], nextCursor: first })))
        await expect(getPublicAutoCareProviderIds()).rejects.toThrow('did not advance')
    })

    it('accepts a genuinely empty published catalog', async () => {
        vi.stubGlobal('fetch', vi.fn(async () => Response.json({ items: [], nextCursor: null })))
        expect(await getPublicAutoCareProviderIds()).toEqual([])
    })

    it('reads all providers across the 50000 boundary without truncation', async () => {
        const ids = Array.from({ length: 50_001 }, (_, index) => `00000000-0000-4000-8000-${index.toString(16).padStart(12, '0')}`)
        const fetch = vi.fn(async (url: URL) => {
            const cursor = url.searchParams.get('cursor')
            const start = cursor ? Number.parseInt(cursor.slice(-12), 16) + 1 : 0
            const items = ids.slice(start, start + 5000)
            return Response.json({ items, nextCursor: start + items.length < ids.length ? items.at(-1) : null })
        })
        vi.stubGlobal('fetch', fetch)
        expect(await getPublicAutoCareProviderIds()).toEqual(ids)
        expect(fetch).toHaveBeenCalledTimes(11)
    })
})

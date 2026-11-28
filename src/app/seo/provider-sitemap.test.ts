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
})

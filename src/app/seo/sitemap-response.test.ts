import { afterEach, describe, expect, it, vi } from 'vitest'
import { GET } from '../sitemap.xml/route.route'
import { getPublicAutoCareProviderIds } from './provider-sitemap'
import { GET as getPage } from '../sitemaps/[page]/route.route'
import { publicSitemapPaths } from './public-seo'

vi.mock('./provider-sitemap', () => ({ getPublicAutoCareProviderIds: vi.fn() }))
afterEach(() => { vi.unstubAllEnvs(); vi.resetAllMocks() })

describe('sitemap response during API failure', () => {
    it('returns a temporary non-cacheable error when inventory cannot be completed', async () => {
        vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://example.test')
        vi.mocked(getPublicAutoCareProviderIds).mockRejectedValue(new Error('Synthetic failure'))
        const response = await GET()
        expect(response.status).toBe(503)
        expect(response.headers.get('Cache-Control')).toBe('no-store')
        expect(response.headers.get('Retry-After')).toBe('60')
        expect(await response.text()).not.toContain('<urlset')
    })

    it('publishes the static pages when the API confirms an empty catalog', async () => {
        vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://example.test')
        vi.mocked(getPublicAutoCareProviderIds).mockResolvedValue([])
        const response = await GET()
        expect(response.status).toBe(200)
        expect(await response.text()).toContain('https://example.test/services')
    })

    const ids = (count: number) => Array.from({ length: count }, (_, index) =>
        `00000000-0000-4000-8000-${index.toString(16).padStart(12, '0')}`)

    it('keeps exactly 50000 unique URLs in one document including static pages', async () => {
        vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://example.test')
        const providers = ids(50_000 - publicSitemapPaths.length)
        vi.mocked(getPublicAutoCareProviderIds).mockResolvedValue([...providers, providers[0]!])
        const response = await GET()
        const xml = await response.text()
        expect(response.status).toBe(200)
        expect(xml).toContain('<urlset')
        expect(xml.match(/<loc>/g)).toHaveLength(50_000)
    })

    it('splits 50011 URLs into complete non-overlapping documents and publishes an index', async () => {
        vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://example.test')
        vi.mocked(getPublicAutoCareProviderIds).mockResolvedValue(ids(50_000))
        const response = await GET()
        const index = await response.text()
        expect(response.status).toBe(200)
        expect(index).toContain('<sitemapindex')
        const urls = [...index.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]!)
        expect(urls.map((url) => new URL(url).pathname)).toEqual(['/sitemaps/0', '/sitemaps/1'])
        expect(new URL(urls[0]!).searchParams.get('snapshot')).toMatch(/^[a-f0-9]{64}$/)
        const parts: string[][] = []
        for (const page of ['0', '1']) {
            const document = await getPage(new Request(urls[Number(page)]!), { params: Promise.resolve({ page }) })
            expect(document.status).toBe(200)
            const xml = await document.text()
            expect(xml).toContain('<urlset')
            parts.push([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]!))
        }
        expect(parts.map((part) => part.length)).toEqual([50_000, 11])
        expect(new Set(parts.flat()).size).toBe(50_011)
        expect((await getPage(new Request('https://example.test/sitemaps/2'), { params: Promise.resolve({ page: '2' }) })).status).toBe(404)
        vi.mocked(getPublicAutoCareProviderIds).mockResolvedValue(ids(49_999))
        const changed = await getPage(new Request(urls[0]!), { params: Promise.resolve({ page: '0' }) })
        expect(changed.status).toBe(503)
        expect(changed.headers.get('Cache-Control')).toBe('no-store')
    })

    it('rejects malformed page numbers without reading inventory', async () => {
        for (const page of ['-1', 'invalid', '1.5', '9007199254740992']) {
            const response = await getPage(new Request('https://example.test'), { params: Promise.resolve({ page }) })
            expect(response.status).toBe(404)
        }
        expect(getPublicAutoCareProviderIds).not.toHaveBeenCalled()
    })

    it('also returns no-store 503 for a failed child document', async () => {
        vi.mocked(getPublicAutoCareProviderIds).mockRejectedValue(new Error('Synthetic outage'))
        const response = await getPage(new Request('https://example.test'), { params: Promise.resolve({ page: '0' }) })
        expect(response.status).toBe(503)
        expect(response.headers.get('Cache-Control')).toBe('no-store')
    })
})

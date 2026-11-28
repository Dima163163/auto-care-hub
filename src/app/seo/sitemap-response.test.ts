import { afterEach, describe, expect, it, vi } from 'vitest'
import { GET } from '../sitemap.xml/route.route'
import { getPublicAutoCareProviderIds } from './provider-sitemap'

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
})

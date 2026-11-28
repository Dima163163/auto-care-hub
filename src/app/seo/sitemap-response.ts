import { createHash } from 'node:crypto'
import { getPublicAutoCareProviderIds } from './provider-sitemap'
import { createSitemapIndex, createSitemapUrlset, getPublicSiteUrl, getSitemapUrls, MAX_SITEMAP_URLS, publicSitemapPaths } from './public-seo'

/** Root serves a URL set for a small catalog and an index when it needs multiple documents. */
export async function getSitemapResponse(page?: number, expectedSnapshot?: string) {
    try {
        const siteUrl = getPublicSiteUrl()
        const unconfiguredProductionSite = process.env.NODE_ENV === 'production' && !process.env.NEXT_PUBLIC_SITE_URL
        const ids = unconfiguredProductionSite ? [] : await getPublicAutoCareProviderIds()
        const urls = getSitemapUrls(siteUrl, unconfiguredProductionSite ? [] : publicSitemapPaths, ids)
        const snapshot = createHash('sha256').update(JSON.stringify(urls)).digest('hex')
        if (expectedSnapshot && expectedSnapshot !== snapshot) throw new Error('Sitemap inventory changed')
        let body: string
        if (page !== undefined) {
            const selected = urls.slice(page * MAX_SITEMAP_URLS, (page + 1) * MAX_SITEMAP_URLS)
            if (selected.length === 0) return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } })
            body = createSitemapUrlset(selected)
        } else if (urls.length <= MAX_SITEMAP_URLS) {
            body = createSitemapUrlset(urls)
        } else {
            const pages = Math.ceil(urls.length / MAX_SITEMAP_URLS)
            body = createSitemapIndex(Array.from({ length: pages }, (_, index) => {
                const url = new URL(`/sitemaps/${index}`, siteUrl)
                url.searchParams.set('snapshot', snapshot)
                return url.toString()
            }))
        }
        return new Response(body, {
            headers: {
                'Content-Type': 'application/xml; charset=utf-8',
                'Cache-Control': 'public, max-age=300, stale-while-revalidate=600',
            },
        })
    } catch {
        return new Response('Sitemap temporarily unavailable', {
            status: 503,
            headers: { 'Cache-Control': 'no-store', 'Retry-After': '60' },
        })
    }
}

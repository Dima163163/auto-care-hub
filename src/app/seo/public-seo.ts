export const publicSitemapPaths = [
    '/',
    '/services',
    '/cabinets',
    '/for-owners',
    '/about',
    '/reviews',
    '/features',
    '/help',
    '/agreement',
    '/rules',
    '/privacy',
] as const

export function getPublicSiteUrl(configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL) {
    if (configuredSiteUrl) return new URL(configuredSiteUrl).origin
    return 'http://localhost:3000'
}

export function createRobotsTxt(siteUrl: string, { disallowAll = false } = {}) {
    const lines = ['User-agent: *']

    if (disallowAll) {
        lines.push('Disallow: /')
        return `${lines.join('\n')}\n`
    }

    lines.push(
        'Allow: /',
        'Disallow: /admin/',
        'Disallow: /super-admin/',
        'Disallow: /owner/',
        'Disallow: /profile/',
        'Disallow: /chats/',
        'Disallow: /onboarding/',
        'Disallow: /notifications/',
        'Disallow: /login',
        'Disallow: /register',
        'Disallow: /forgot-password',
        'Disallow: /password/',
        'Disallow: /verify-email',
        'Disallow: /favorites',
        `Sitemap: ${new URL('/sitemap.xml', siteUrl).toString()}`,
    )
    return `${lines.join('\n')}\n`
}

export const MAX_SITEMAP_URLS = 50_000
const MAX_SITEMAP_BYTES = 52_428_800

export function getSitemapUrls(siteUrl: string, paths: readonly string[], providerIds: readonly string[]) {
    return [...new Set([
        ...paths.map((pathname) => new URL(pathname, siteUrl).toString()),
        ...providerIds.map((providerId) => new URL(`/services/${encodeURIComponent(providerId)}`, siteUrl).toString()),
    ])]
}

function createSitemapDocument(kind: 'urlset' | 'sitemapindex', entries: string[]) {
    if (entries.length > MAX_SITEMAP_URLS) throw new Error('Sitemap URL limit exceeded')
    const xml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        `<${kind} xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
        ...entries,
        `</${kind}>`,
        '',
    ].join('\n')
    if (new TextEncoder().encode(xml).byteLength > MAX_SITEMAP_BYTES) throw new Error('Sitemap byte limit exceeded')
    return xml
}

export function createSitemapUrlset(urls: readonly string[]) {
    return createSitemapDocument('urlset', urls.map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`))
}

export function createSitemapIndex(urls: readonly string[]) {
    return createSitemapDocument('sitemapindex', urls.map((url) => `  <sitemap><loc>${escapeXml(url)}</loc></sitemap>`))
}

export function createSitemapXml(siteUrl: string, paths: readonly string[], providerIds: readonly string[]) {
    return createSitemapUrlset(getSitemapUrls(siteUrl, paths, providerIds))
}

function escapeXml(value: string) {
    return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;')
}

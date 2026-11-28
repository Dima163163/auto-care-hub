type PublicProviderPage = { items: string[]; nextCursor: string | null }

function getApiOrigin() {
    return new URL(process.env.NEXT_PUBLIC_API_ORIGIN ?? 'http://127.0.0.1:4000')
}

async function fetchProviderPage(url: URL): Promise<PublicProviderPage | null> {
    try {
        const response = await fetch(url, { next: { revalidate: 300 }, signal: AbortSignal.timeout(5_000) })
        if (!response.ok) return null
        return await response.json() as PublicProviderPage
    } catch {
        return null
    }
}

export function getPrerenderProviderIds(value = process.env.NEXT_PUBLIC_PRERENDER_PROVIDER_IDS ?? '') {
    return [...new Set(value.split(',').map((id) => id.trim())
        .filter((id) => /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(id)))]
}

export async function getPublicAutoCareProviderIds() {
    const providerIds = new Set<string>()
    let cursor: string | null = null
    do {
        const url = new URL('/v1/seo/providers', getApiOrigin())
        url.searchParams.set('limit', '1000')
        if (cursor) url.searchParams.set('cursor', cursor)
        const page = await fetchProviderPage(url)
        if (!page || !Array.isArray(page.items)) break
        for (const id of page.items) providerIds.add(id)
        cursor = page.nextCursor
    } while (cursor)
    return [...providerIds]
}

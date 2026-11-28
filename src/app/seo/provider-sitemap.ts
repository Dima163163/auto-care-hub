import { z } from 'zod'

const providerPageSchema = z.object({
    items: z.array(z.string().uuid()).max(5000),
    nextCursor: z.string().uuid().nullable(),
}).strict()

function getApiOrigin() {
    return new URL(process.env.NEXT_PUBLIC_API_ORIGIN ?? 'http://127.0.0.1:4000')
}

async function fetchProviderPage(url: URL, deadline: AbortSignal) {
    const response = await fetch(url, {
        next: { revalidate: 300 },
        signal: AbortSignal.any([deadline, AbortSignal.timeout(5_000)]),
    })
    if (!response.ok) throw new Error('Public provider inventory unavailable')
    return providerPageSchema.parse(await response.json())
}

export function getPrerenderProviderIds(value = process.env.NEXT_PUBLIC_PRERENDER_PROVIDER_IDS ?? '') {
    return [...new Set(value.split(',').map((id) => id.trim())
        .filter((id) => /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(id)))]
}

export async function getPublicAutoCareProviderIds() {
    const providerIds = new Set<string>()
    const deadline = AbortSignal.timeout(20_000)
    let cursor: string | null = null
    do {
        deadline.throwIfAborted()
        const url = new URL('/v1/seo/providers', getApiOrigin())
        url.searchParams.set('limit', '5000')
        if (cursor) url.searchParams.set('cursor', cursor)
        const page = await fetchProviderPage(url, deadline)
        if (page.items.some((id, index) => id <= (page.items[index - 1] ?? cursor ?? ''))) {
            throw new Error('Public provider inventory did not advance')
        }
        if (page.nextCursor && (page.items.length === 0 || page.nextCursor !== page.items.at(-1))) {
            throw new Error('Public provider inventory cursor is invalid')
        }
        for (const id of page.items) providerIds.add(id)
        cursor = page.nextCursor
    } while (cursor)
    return [...providerIds]
}

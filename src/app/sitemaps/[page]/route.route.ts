import { getSitemapResponse } from '@/app/seo/sitemap-response'

export const dynamic = 'force-dynamic'

export async function GET(request: Request, { params }: { params: Promise<{ page: string }> }) {
    const { page } = await params
    const index = Number(page)
    const snapshot = new URL(request.url).searchParams.get('snapshot')
    if (!/^\d+$/.test(page) || !Number.isSafeInteger(index) || index < 0 || (snapshot !== null && !/^[a-f0-9]{64}$/.test(snapshot))) {
        return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } })
    }
    return getSitemapResponse(index, snapshot ?? undefined)
}

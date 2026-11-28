import { getSitemapResponse } from '@/app/seo/sitemap-response'

export const dynamic = 'force-dynamic'

export function GET() {
    return getSitemapResponse()
}

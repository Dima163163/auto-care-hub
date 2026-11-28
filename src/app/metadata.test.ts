import { describe, expect, it } from 'vitest'

import { getAppMetadata, getRouteMetadata, resolveRequestLocale } from './metadata'
import { getAuthRouteCopy, shouldNoIndexRoute } from '../shared/config/route-metadata-policy'

describe('route metadata SEO boundaries', () => {
    it.each([
        ['en-US,en;q=0.9,ru;q=0.1', 'en'],
        ['en,ru;q=0', 'en'],
        ['en;q=0.2,ru-RU;q=0.9', 'ru'],
        ['ru;q=invalid,en;q=0.5', 'en'],
        ['ru;q=0,en;q=0', 'en'],
        ['ru;q=0.7,en;q=0.7', 'ru'],
    ])('respects browser language weights for %s', (value, expected) => {
        expect(resolveRequestLocale(new Headers({ 'accept-language': value }))).toBe(expected)
    })
    it('uses the validated URL locale before the stored language and browser preference', () => {
        const headers = new Headers({
            'x-autocare-request-locale': 'ru',
            cookie: 'autocare-hub-locale=en',
            'accept-language': 'en-US',
        })
        expect(resolveRequestLocale(headers)).toBe('ru')
        headers.set('x-autocare-request-locale', 'unsupported')
        expect(resolveRequestLocale(headers)).toBe('en')
    })

    it.each([
        ['es-MX', 'es', 'Encuentra talleres de confianza', 'Iniciar sesión'],
        ['ro-RO', 'ro', 'Găsește service-uri auto de încredere', 'Autentificare'],
    ] as const)('localizes server metadata for a direct %s link', (value, locale, discoveryTitle, loginTitle) => {
        const headers = new Headers({
            'x-autocare-request-locale': value,
            cookie: 'autocare-hub-locale=ru',
            'accept-language': 'ru',
        })
        expect(resolveRequestLocale(headers)).toBe(locale)
        expect(getRouteMetadata('/services', { locale })).toMatchObject({ title: { absolute: `${discoveryTitle} | AutoCare Hub` } })
        expect(getRouteMetadata('/login', { locale })).toMatchObject({
            title: { absolute: `${loginTitle} | AutoCare Hub` },
            robots: { index: false },
        })
    })
    it.each(['es', 'ro'])('restores the saved %s locale without a URL parameter', (locale) => {
        expect(resolveRequestLocale(new Headers({
            cookie: `autocare-hub-locale=${locale}`, 'accept-language': 'en-US',
        }))).toBe(locale)
    })

    it('indexes the canonical service discovery landing page', () => {
        expect(getRouteMetadata('/services').robots).toMatchObject({ index: true, follow: true })
    })

    it('keeps query-based discovery results out of the index', () => {
        expect(getRouteMetadata('/services', { hasSearchParams: true }).robots).toMatchObject({ index: false, follow: true })
    })

    it('keeps request and private workspace routes out of the index', () => {
        expect(getRouteMetadata('/services/api-proservice-moscow/request').robots).toMatchObject({ index: false, follow: true })
        expect(getRouteMetadata('/owner/dashboard').robots).toMatchObject({ index: false, follow: true })
        expect(getRouteMetadata('/super-admin/dashboard').robots).toMatchObject({ index: false, follow: true })
        expect(getRouteMetadata('/verify-email').robots).toMatchObject({ index: false, follow: true })
        expect(getRouteMetadata('/favorites').robots).toMatchObject({ index: false, follow: true })
        expect(getRouteMetadata('/community/clients/10000000-0000-4000-8000-000000000001').robots).toMatchObject({ index: false, follow: true })
    })

    it('uses the same auth copy and noindex policy as client navigation', () => {
        for (const locale of ['en', 'ru'] as const) {
            const direct = getRouteMetadata('/login', { locale })
            expect(direct.title).toEqual({ absolute: getAuthRouteCopy('/login', locale)?.title })
            expect(direct.description).toBe(getAuthRouteCopy('/login', locale)?.description)
            expect(direct.robots).toMatchObject({ index: false, follow: true })
        }
        expect(shouldNoIndexRoute('/services', false)).toBe(false)
        expect(shouldNoIndexRoute('/services', true)).toBe(true)
        expect(shouldNoIndexRoute('/services/provider/request')).toBe(true)
        expect(shouldNoIndexRoute('/favorites')).toBe(true)
    })

    it('provides Open Graph metadata for provider profiles', () => {
        const metadata = getRouteMetadata('/services/api-proservice-moscow')
        expect(metadata.openGraph).toMatchObject({ type: 'website', siteName: 'AutoCare Hub' })
        expect(metadata.alternates).toMatchObject({ canonical: expect.stringContaining('/services/api-proservice-moscow') })
    })

    it('renders Russian route and root metadata when the saved locale is Russian', () => {
        expect(getRouteMetadata('/services', { locale: 'ru' })).toMatchObject({
            title: { absolute: 'Найдите надёжный автосервис | AutoCare Hub' },
            openGraph: { title: 'Найдите надёжный автосервис | AutoCare Hub' },
        })
        expect(getAppMetadata('ru')).toMatchObject({
            title: { default: 'AutoCare Hub — проверенные автосервисы рядом' },
            description: 'Сравнивайте цены, отзывы и свободное время проверенных автосервисов поблизости.',
        })
    })
})

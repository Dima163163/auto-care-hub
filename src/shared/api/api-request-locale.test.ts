import { configureStore } from '@reduxjs/toolkit'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getInitialLocale } from '@/shared/config/i18n'
import { baseApi } from './baseApi'

vi.mock('@/shared/config/api', () => ({
    API_BASE_URL: 'http://localhost/api', IS_REAL_API: true, IS_MOCK_API: false,
}))

const testApi = baseApi.injectEndpoints({
    endpoints: (build) => ({
        requestLocaleTest: build.query<{ ok: boolean }, void>({ query: () => '/locale-test' }),
    }),
})

afterEach(() => {
    vi.unstubAllGlobals()
    window.localStorage.clear()
    window.history.replaceState(null, '', '/')
})

describe('API language matches the selected pilot locale', () => {
    it.each(['es', 'ro'])('keeps %s in direct-link requests and later navigation', async (locale) => {
        const requests: Request[] = []
        vi.stubGlobal('fetch', vi.fn(async (request: Request) => {
            requests.push(request)
            return new Response(JSON.stringify({ ok: true }), { headers: { 'content-type': 'application/json' } })
        }))
        const store = configureStore({
            reducer: { [baseApi.reducerPath]: baseApi.reducer },
            middleware: (defaults) => defaults().concat(baseApi.middleware),
        })
        try {
            window.history.replaceState(null, '', `/services?lang=${locale}`)
            expect(getInitialLocale()).toBe(locale)
            await store.dispatch(testApi.endpoints.requestLocaleTest.initiate(undefined, {
                subscribe: false, forceRefetch: true,
            })).unwrap()
            // The locale provider persists the chosen locale before ordinary app links are followed.
            window.localStorage.setItem('autocare-hub-locale', locale)
            window.history.replaceState(null, '', '/profile')
            expect(getInitialLocale()).toBe(locale)
            await store.dispatch(testApi.endpoints.requestLocaleTest.initiate(undefined, {
                subscribe: false, forceRefetch: true,
            })).unwrap()
            expect(requests.map((request) => request.headers.get('Accept-Language'))).toEqual([locale, locale])
        } finally {
            store.dispatch(baseApi.util.resetApiState())
        }
    })
})

import { readBrowserPreference } from '../lib/browser-preferences-storage'

export const SUPPORTED_LOCALES = [
    'en',
    'ru',
    'ro',
    'es',
    'de',
    'fr',
    'pt',
    'it',
    'pl',
    'nl',
    'uk',
    'cs',
    'el',
    'sv',
    'zh',
    'ja',
    'ko',
    'ar',
    'tr',
    'hi',
] as const

export type SupportedLocale = typeof SUPPORTED_LOCALES[number]

export const DEFAULT_LOCALE: SupportedLocale = 'en'

/**
 * Languages exposed to users during the current launch phase.
 * The remaining translation packs stay in the registry for future rollout,
 * SEO and existing data compatibility, but are intentionally not selectable.
 */
export const VISIBLE_LOCALES = ['en', 'ru'] as const satisfies ReadonlyArray<SupportedLocale>
const SERVER_LOCALES = [...VISIBLE_LOCALES, 'es', 'ro'] as const
export type ServerLocale = typeof SERVER_LOCALES[number]

export const LOCALE_STORAGE_KEY = 'autocare-hub-locale'
export const REQUEST_LOCALE_HEADER = 'x-autocare-request-locale'
const LEGACY_LOCALE_STORAGE_KEY = 'autocare-hub-locale-v1'

export const LOCALE_OPTIONS = [
    { value: 'en', nativeLabel: 'English', shortLabel: 'EN', intlTag: 'en-US', direction: 'ltr' },
    { value: 'ru', nativeLabel: 'Русский', shortLabel: 'RU', intlTag: 'ru-RU', direction: 'ltr' },
    { value: 'ro', nativeLabel: 'Română', shortLabel: 'RO', intlTag: 'ro-RO', direction: 'ltr' },
    { value: 'es', nativeLabel: 'Español', shortLabel: 'ES', intlTag: 'es-ES', direction: 'ltr' },
    { value: 'de', nativeLabel: 'Deutsch', shortLabel: 'DE', intlTag: 'de-DE', direction: 'ltr' },
    { value: 'fr', nativeLabel: 'Français', shortLabel: 'FR', intlTag: 'fr-FR', direction: 'ltr' },
    { value: 'pt', nativeLabel: 'Português', shortLabel: 'PT', intlTag: 'pt-BR', direction: 'ltr' },
    { value: 'it', nativeLabel: 'Italiano', shortLabel: 'IT', intlTag: 'it-IT', direction: 'ltr' },
    { value: 'pl', nativeLabel: 'Polski', shortLabel: 'PL', intlTag: 'pl-PL', direction: 'ltr' },
    { value: 'nl', nativeLabel: 'Nederlands', shortLabel: 'NL', intlTag: 'nl-NL', direction: 'ltr' },
    { value: 'uk', nativeLabel: 'Українська', shortLabel: 'UK', intlTag: 'uk-UA', direction: 'ltr' },
    { value: 'cs', nativeLabel: 'Čeština', shortLabel: 'CS', intlTag: 'cs-CZ', direction: 'ltr' },
    { value: 'el', nativeLabel: 'Ελληνικά', shortLabel: 'EL', intlTag: 'el-GR', direction: 'ltr' },
    { value: 'sv', nativeLabel: 'Svenska', shortLabel: 'SV', intlTag: 'sv-SE', direction: 'ltr' },
    { value: 'zh', nativeLabel: '中文', shortLabel: 'ZH', intlTag: 'zh-CN', direction: 'ltr' },
    { value: 'ja', nativeLabel: '日本語', shortLabel: 'JA', intlTag: 'ja-JP', direction: 'ltr' },
    { value: 'ko', nativeLabel: '한국어', shortLabel: 'KO', intlTag: 'ko-KR', direction: 'ltr' },
    { value: 'ar', nativeLabel: 'العربية', shortLabel: 'AR', intlTag: 'ar', direction: 'rtl' },
    { value: 'tr', nativeLabel: 'Türkçe', shortLabel: 'TR', intlTag: 'tr-TR', direction: 'ltr' },
    { value: 'hi', nativeLabel: 'हिन्दी', shortLabel: 'HI', intlTag: 'hi-IN', direction: 'ltr' },
] as const satisfies ReadonlyArray<{
    value: SupportedLocale
    nativeLabel: string
    shortLabel: string
    intlTag: string
    direction: 'ltr' | 'rtl'
}>

export const VISIBLE_LOCALE_OPTIONS = LOCALE_OPTIONS.filter((option) =>
    VISIBLE_LOCALES.includes(option.value as typeof VISIBLE_LOCALES[number]),
)

export function isVisibleLocale(locale: SupportedLocale) {
    return VISIBLE_LOCALES.includes(locale as typeof VISIBLE_LOCALES[number])
}

export function getLocaleOption(locale: SupportedLocale) {
    return LOCALE_OPTIONS.find((option) => option.value === locale) ?? LOCALE_OPTIONS[0]!
}

export function normalizeLocale(value: string | undefined): SupportedLocale | undefined {
    if (!value) return undefined

    const baseLocale = value.trim().toLowerCase().split('-')[0]

    return SUPPORTED_LOCALES.includes(baseLocale as SupportedLocale)
        ? baseLocale as SupportedLocale
        : undefined
}

export function normalizePublicLocale(value: string | null | undefined): 'en' | 'ru' | undefined {
    const locale = normalizeLocale(value ?? undefined)
    return locale === 'en' || locale === 'ru' ? locale : undefined
}

export function normalizeServerLocale(value: string | null | undefined): ServerLocale | undefined {
    const locale = normalizeLocale(value ?? undefined)
    return SERVER_LOCALES.find((candidate) => candidate === locale)
}

export function resolveBrowserLocale(acceptLanguage: string | null): 'en' | 'ru' {
    if (!acceptLanguage || acceptLanguage.length > 512) return 'en'
    const preferences = acceptLanguage.split(',').map((part, index) => {
        const [tag, ...parameters] = part.split(';')
        const qualityParameter = parameters.find((parameter) => parameter.trim().startsWith('q='))
        const quality = qualityParameter ? Number(qualityParameter.trim().slice(2)) : 1
        return { locale: normalizePublicLocale(tag), quality, index }
    }).filter(({ locale, quality }) => locale && Number.isFinite(quality) && quality > 0 && quality <= 1)
        .sort((left, right) => right.quality - left.quality || left.index - right.index)
    return preferences[0]?.locale ?? 'en'
}

export function getStoredLocale(): SupportedLocale {
    if (typeof window === 'undefined') {
        return DEFAULT_LOCALE
    }

    const savedLocale = normalizeLocale(
        readBrowserPreference(LOCALE_STORAGE_KEY) ??
        readBrowserPreference(LEGACY_LOCALE_STORAGE_KEY) ??
        undefined,
    )

    // Preserve a pilot locale selected through a direct link across navigation.
    const savedPilotLocale = normalizeServerLocale(savedLocale)
    if (savedPilotLocale) return savedPilotLocale

    const browserLocale = normalizeLocale(window.navigator.language)

    return browserLocale && isVisibleLocale(browserLocale) ? browserLocale : DEFAULT_LOCALE
}

export function getUrlLocale(): SupportedLocale | undefined {
    if (typeof window === 'undefined') return undefined
    return normalizeLocale(new URLSearchParams(window.location.search).get('lang') ?? undefined)
}

export function getInitialLocale(): SupportedLocale {
    return getUrlLocale() ?? getStoredLocale()
}

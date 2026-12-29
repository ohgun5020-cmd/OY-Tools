// Keep the language menu, routing and crawlers on the same set of PIGER pages.
export const LOCALE_PATHS = {
  ko: "/",
  en: "/en",
  ja: "/ja",
  es: "/es",
  "pt-br": "/pt-br",
  "zh-cn": "/zh-cn",
} as const

export type LocaleCode = keyof typeof LOCALE_PATHS
export const LOCALES = Object.keys(LOCALE_PATHS) as LocaleCode[]

export function isLocaleCode(value: string | null | undefined): value is LocaleCode {
  return typeof value === "string" && Object.hasOwn(LOCALE_PATHS, value)
}

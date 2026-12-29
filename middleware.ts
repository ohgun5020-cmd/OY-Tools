import { NextResponse, type NextRequest } from "next/server"
import { matchPolicyPath, policyPath } from "./lib/policy-paths"
import { LOCALE_PATHS, LOCALES, type LocaleCode } from "./lib/locales"

const LOCALE_COOKIE = "pigma-locale"
const LEGACY_HOSTS = new Set(["oy-tools-production.up.railway.app"])
const CANONICAL_HOST = "pigerplugin.com"
const FIXED_LOCALE_PATHS: Record<string, LocaleCode> = {
  "/psd-export": "en",
  "/psd-converter": "ko",
}

export function middleware(request: NextRequest) {
  const canonicalRedirect = redirectLegacyHost(request)
  if (canonicalRedirect) {
    return canonicalRedirect
  }

  // Make It has its own language URLs and does not use the PIGER locale cookie.
  if (request.nextUrl.pathname === "/makeit" || request.nextUrl.pathname.startsWith("/makeit/")) {
    return NextResponse.next()
  }

  const selectedLocale = normalizeLocale(request.nextUrl.searchParams.get("lang"))
  const readOnly = request.method === "GET" || request.method === "HEAD"
  // The original unprefixed URLs stay usable in plugin, email and checkout links.
  // A localized link takes precedence over both the browser and a previous language choice.
  const policy = readOnly && matchPolicyPath(request.nextUrl.pathname)
  if (policy) {
    const prefix = normalizeLocale(policy.prefix)
    const locale = selectedLocale || prefix
    if (locale && (!policy.prefix || prefix)) {
      const pathname = policyPath(locale, policy.slug)
      if (selectedLocale || pathname !== request.nextUrl.pathname) {
        return redirectWithLocale(request, locale, pathname, true)
      }
      return nextWithLocale(request, locale)
    }
  }

  if (readOnly && /^\/zh(?:-hans|-cn)?$/i.test(request.nextUrl.pathname) && request.nextUrl.pathname !== "/zh-cn") {
    const locale = selectedLocale || "zh-cn"
    return redirectWithLocale(request, locale, LOCALE_PATHS[locale], true)
  }
  // Localized account links share the original sign-in, OAuth and dashboard routes.
  const accountPath = /^\/([^/]+)\/(login|signup|dashboard)$/.exec(request.nextUrl.pathname)
  const accountLocale = accountPath && normalizeLocale(accountPath[1])
  if (readOnly && accountPath && accountLocale) {
    return redirectWithLocale(request, selectedLocale || accountLocale, "/" + accountPath[2], true)
  }
  if (selectedLocale) {
    const pathname = shouldUseLocaleHomePath(request.nextUrl.pathname)
      ? LOCALE_PATHS[selectedLocale]
      : request.nextUrl.pathname
    return redirectWithLocale(request, selectedLocale, pathname, true)
  }

  const pathLocale = request.nextUrl.pathname === "/" ? null : getLocaleFromPath(request.nextUrl.pathname)
  if (pathLocale) {
    return nextWithLocale(request, pathLocale)
  }

  const fixedLocale = FIXED_LOCALE_PATHS[request.nextUrl.pathname]
  if (fixedLocale) {
    return nextWithLocale(request, fixedLocale)
  }

  const cookieLocale = normalizeLocale(request.cookies.get(LOCALE_COOKIE)?.value)
  const browserLocale = cookieLocale || pickLocaleFromAcceptLanguage(request.headers.get("accept-language"))
  if (request.nextUrl.pathname !== "/") {
    return nextWithLocale(request, browserLocale)
  }

  return redirectWithLocale(request, browserLocale, LOCALE_PATHS[browserLocale], false)
}

function redirectLegacyHost(request: NextRequest) {
  const host = request.headers.get("host")?.split(":")[0]?.toLowerCase()
  if (!host || !LEGACY_HOSTS.has(host)) {
    return null
  }

  const url = request.nextUrl.clone()
  url.protocol = "https:"
  url.hostname = CANONICAL_HOST
  url.port = ""
  return NextResponse.redirect(url, 301)
}

function redirectWithLocale(request: NextRequest, locale: LocaleCode, pathname: string, cleanLangParam: boolean) {
  const url = request.nextUrl.clone()
  url.pathname = pathname

  if (cleanLangParam) {
    url.searchParams.delete("lang")
  }

  if (url.pathname === request.nextUrl.pathname && url.search === request.nextUrl.search) {
    return nextWithLocale(request, locale)
  }

  const response = NextResponse.redirect(url, 307)
  setLocaleCookie(response, locale)
  return response
}

function nextWithLocale(request: NextRequest, locale: LocaleCode) {
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set("x-pigma-locale", locale)
  requestHeaders.set("x-pigma-route-path", request.nextUrl.pathname)

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  })
  setLocaleCookie(response, locale)
  return response
}

function setLocaleCookie(response: NextResponse, locale: LocaleCode) {
  response.cookies.set(LOCALE_COOKIE, locale, {
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
    sameSite: "lax",
  })
}

function getLocaleFromPath(pathname: string): LocaleCode | null {
  return LOCALES.find((locale) => LOCALE_PATHS[locale] === pathname) || null
}

function shouldUseLocaleHomePath(pathname: string) {
  return pathname === "/" || getLocaleFromPath(pathname) !== null
}

function pickLocaleFromAcceptLanguage(header: string | null): LocaleCode {
  if (!header) {
    return "en"
  }

  const preferredLanguages = header
    .split(",")
    .map((part) => {
      const [tag = "", qValue = "q=1"] = part.trim().split(";")
      const quality = Number.parseFloat(qValue.replace("q=", ""))
      return { tag: tag.toLowerCase(), quality: Number.isFinite(quality) ? quality : 1 }
    })
    .filter(({ tag, quality }) => tag.length > 0 && quality > 0)
    .sort((a, b) => b.quality - a.quality)

  for (const { tag } of preferredLanguages) {
    const locale = normalizeLocale(tag)
    if (locale) {
      return locale
    }
  }

  return "en"
}

function normalizeLocale(value: string | undefined | null): LocaleCode | null {
  const locale = value?.toLowerCase().replace("_", "-")
  if (!locale) {
    return null
  }

  if (locale === "ko" || locale.startsWith("ko-")) {
    return "ko"
  }

  if (locale === "ja" || locale.startsWith("ja-")) {
    return "ja"
  }

  if (locale === "es" || locale.startsWith("es-")) {
    return "es"
  }

  if (locale === "zh" || locale.startsWith("zh-")) {
    return "zh-cn"
  }

  if (locale === "pt" || locale.startsWith("pt-")) {
    return "pt-br"
  }

  if (locale === "en" || locale.startsWith("en-")) {
    return "en"
  }

  return null
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|assets|fonts|favicon.ico|icon.png|icon.svg|apple-icon.png|opengraph-image|manifest.webmanifest|robots.txt|sitemap.xml|google.*\\.html).*)",
  ],
}

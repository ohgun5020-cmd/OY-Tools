import type { Metadata } from "next"
import { LOCALES, type LocaleCode } from "./locales"
import { HTML_LANG, OPEN_GRAPH_LOCALES, SITE_NAME, absoluteUrl } from "./seo"
import { policyPath, type PolicySlug } from "./policy-paths"

export function policyAlternates(slug: PolicySlug) {
  const languages = Object.fromEntries(
    LOCALES.map((locale) => [HTML_LANG[locale], absoluteUrl(policyPath(locale, slug))]),
  )
  return { ...languages, "x-default": absoluteUrl("/" + slug) }
}

export function buildPolicyMetadata(
  locale: LocaleCode,
  slug: PolicySlug,
  document: { title: string; intro: string },
): Metadata {
  const title = document.title + " | " + SITE_NAME
  const description = document.intro
  const canonical = absoluteUrl(policyPath(locale, slug))
  return {
    title,
    description,
    keywords: null,
    category: null,
    classification: null,
    alternates: { canonical, languages: policyAlternates(slug) },
    openGraph: {
      title,
      description,
      type: "website",
      siteName: SITE_NAME,
      url: canonical,
      locale: OPEN_GRAPH_LOCALES[locale],
      alternateLocale: LOCALES.filter((key) => key !== locale).map((key) => OPEN_GRAPH_LOCALES[key]),
    },
    twitter: { card: "summary", title, description },
  }
}

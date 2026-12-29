import type { MetadataRoute } from "next"
import { LOCALES } from "@/lib/locales"
import { POLICY_SLUGS, policyPath } from "@/lib/policy-paths"
import { policyAlternates } from "@/lib/policy-seo"

import { ABSOLUTE_LANGUAGE_ALTERNATES, LOCALE_PATHS, absoluteUrl } from "@/lib/seo"

const lastModified = new Date("2026-06-18T00:00:00.000Z")

export default function sitemap(): MetadataRoute.Sitemap {
  const homePages = Object.entries(LOCALE_PATHS).map(([locale, path]) => ({
    url: absoluteUrl(path),
    lastModified: new Date("2026-12-29T00:00:00.000Z"),
    changeFrequency: "weekly" as const,
    priority: locale === "ko" || locale === "en" ? 1 : 0.9,
    alternates: { languages: ABSOLUTE_LANGUAGE_ALTERNATES },
  }))
  return [
    ...homePages,
    {
      url: absoluteUrl("/pricing"),
      lastModified,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: absoluteUrl("/psd-export"),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: absoluteUrl("/psd-converter"),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    ...POLICY_SLUGS.flatMap((slug) =>
      LOCALES.map((locale) => ({
        url: absoluteUrl(policyPath(locale, slug)),
        lastModified: new Date("2026-12-29T00:00:00.000Z"),
        changeFrequency: "yearly" as const,
        priority: 0.3,
        alternates: { languages: policyAlternates(slug) },
      })),
    ),
  ]
}

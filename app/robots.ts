import type { MetadataRoute } from "next"

import { LOCALE_PATHS, SITE_URL } from "@/lib/seo"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          ...Object.values(LOCALE_PATHS).filter((path) => path !== "/"),
          "/pricing",
          "/psd-export",
          "/psd-converter",
          "/terms",
          "/privacy",
          "/refund-policy",
        ],
        disallow: ["/admin", "/api", "/dashboard", "/login", "/signup"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}

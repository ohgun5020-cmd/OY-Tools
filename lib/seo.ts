import type { Metadata } from "next"

import { PIGER_WEB_URL } from "./links"
import { paidPlans } from "./pricing"

export type LocaleCode = "ko" | "en" | "ja" | "es" | "pt-br"

export const SITE_URL = PIGER_WEB_URL
export const SITE_NAME = "PIGER"

// Use the same revision for browser tabs, shortcuts and installed app icons.
const iconRevision = "d32091c8"
export const SITE_ICONS = {
  svg: `/icon.svg?v=${iconRevision}`,
  png: `/icon.png?v=${iconRevision}`,
  apple: `/apple-icon.png?v=${iconRevision}`,
  color: "#00d348",
}

export const LOCALE_PATHS: Record<LocaleCode, string> = {
  ko: "/",
  en: "/en",
  ja: "/ja",
  es: "/es",
  "pt-br": "/pt-br",
}

export const HTML_LANG: Record<LocaleCode, string> = {
  ko: "ko",
  en: "en",
  ja: "ja",
  es: "es",
  "pt-br": "pt-BR",
}

const OPEN_GRAPH_LOCALES: Record<LocaleCode, string> = {
  ko: "ko_KR",
  en: "en_US",
  ja: "ja_JP",
  es: "es_ES",
  "pt-br": "pt_BR",
}

export const LANGUAGE_ALTERNATES = {
  "ko-KR": "/",
  en: "/en",
  "ja-JP": "/ja",
  es: "/es",
  "pt-BR": "/pt-br",
  "x-default": "/en",
} as const

export const ABSOLUTE_LANGUAGE_ALTERNATES = {
  "ko-KR": absoluteUrl("/"),
  en: absoluteUrl("/en"),
  "ja-JP": absoluteUrl("/ja"),
  es: absoluteUrl("/es"),
  "pt-BR": absoluteUrl("/pt-br"),
  "x-default": absoluteUrl("/en"),
} as const

export const SEO_KEYWORDS = [
  "PIGER",
  "PSD to Figma",
  "Figma to PSD",
  "PSD converter",
  "Figma plugin",
  "Figma PSD export",
  "PSD import",
  "layered PSD export",
  "AI typo check",
  "design cleanup",
  "editable Figma layers",
  "PSD 변환",
  "Figma 플러그인",
  "피그마 PSD",
  "PSD 피그마 변환",
  "오타 검수 AI",
  "디자인 자동화",
]

export const LOCALE_SEO: Record<
  LocaleCode,
  {
    title: string
    description: string
    path: string
  }
> = {
  ko: {
    title: "PIGER | Figma를 레이어가 있는 PSD로, PSD를 Figma로",
    description:
      "피그마에서 선택한 프레임을 레이어가 있는 포토샵 PSD로 내보내세요. 지원되는 텍스트를 수정하고 PSD, AI, EPS, PDF, PPTX, SVG를 Figma로 가져올 수 있어요.",
    path: "/",
  },
  en: {
    title: "PIGER | PSD to Figma and Figma to PSD plugin",
    description:
      "Export Figma frames as layered PSDs with editable text where supported. Import PSD, AI, EPS, PDF, PPTX, and SVG files into Figma.",
    path: "/en",
  },
  ja: {
    title: "PIGER | Figmaからレイヤー付きPSDへ、PSDからFigmaへ",
    description:
      "Figmaのフレームをレイヤー付きPSDに書き出し、対応するテキストを編集できます。PSD、AI、EPS、PDF、PPTX、SVGの読み込みにも対応。",
    path: "/ja",
  },
  es: {
    title: "PIGER | PSD a Figma y Figma a PSD",
    description:
      "Exporta marcos de Figma a PSD con capas y texto editable cuando sea compatible. Importa archivos PSD, AI, EPS, PDF, PPTX y SVG en Figma.",
    path: "/es",
  },
  "pt-br": {
    title: "PIGER | PSD para Figma e Figma para PSD",
    description:
      "Exporte quadros do Figma para PSD com camadas e texto editável quando compatível. Importe arquivos PSD, AI, EPS, PDF, PPTX e SVG no Figma.",
    path: "/pt-br",
  },
}

const FEATURE_LIST = [
  "PSD, AI, EPS, PDF, PPTX, and SVG import",
  "Editable Figma layer cleanup",
  "Layered PSD export with supported editable text and Smart Objects",
  "AI typo check and inline copy fixes",
  "One PSD per frame with optional PNG or JPG previews",
  "Image text extraction",
  "Color palettes and image sharpening",
  "Layer unlock, detach, split, and pixel cleanup tools",
  "Video conversion to GIF and APNG",
]

type MetadataOptions = {
  includeAlternates?: boolean
}

export function buildPigmaMetadata(locale: LocaleCode, options: MetadataOptions = {}): Metadata {
  const { includeAlternates = true } = options
  const seo = LOCALE_SEO[locale]
  const image = "/opengraph-image"
  const alternateLocale = Object.entries(OPEN_GRAPH_LOCALES)
    .filter(([key]) => key !== locale)
    .map(([, value]) => value)

  return {
    metadataBase: new URL(SITE_URL),
    applicationName: SITE_NAME,
    title: seo.title,
    description: seo.description,
    keywords: SEO_KEYWORDS,
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    category: "Design tools",
    classification: "Figma plugin, PSD conversion, AI design workflow",
    manifest: "/manifest.webmanifest",
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    ...(includeAlternates
      ? {
          alternates: {
            canonical: seo.path,
            languages: LANGUAGE_ALTERNATES,
          },
        }
      : {}),
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title: seo.title,
      description: seo.description,
      url: seo.path,
      locale: OPEN_GRAPH_LOCALES[locale],
      alternateLocale,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: "PIGER PSD to Figma and Figma to PSD plugin",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: [image],
    },
    icons: {
      icon: [
        { url: SITE_ICONS.png, type: "image/png", sizes: "128x128" },
        { url: SITE_ICONS.svg, type: "image/svg+xml", sizes: "any" },
      ],
      shortcut: [{ url: SITE_ICONS.png, type: "image/png", sizes: "128x128" }],
      apple: [{ url: SITE_ICONS.apple, type: "image/png", sizes: "128x128" }],
    },
    other: {
      "apple-mobile-web-app-title": SITE_NAME,
      "msapplication-TileColor": SITE_ICONS.color,
      "msapplication-TileImage": SITE_ICONS.png,
      "product:category": "Figma plugin",
      "product:keywords": SEO_KEYWORDS.join(", "),
      "ai:summary":
        "PIGER is a Figma plugin and web workflow for PSD to Figma conversion, Figma to PSD export, editable layer cleanup, AI typo checks, and design automation.",
      "ai:features": FEATURE_LIST.join("; "),
    },
  }
}

export function buildPigmaStructuredData(locale: LocaleCode) {
  const seo = LOCALE_SEO[locale]
  const pageUrl = absoluteUrl(seo.path)
  const pricingUrl = absoluteUrl("/pricing")

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: absoluteUrl("/assets/piger-wordmark.svg"),
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        alternateName: ["Piger"],
        url: SITE_URL,
        inLanguage: Object.values(HTML_LANG),
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
      },
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: seo.title,
        description: seo.description,
        inLanguage: HTML_LANG[locale],
        isPartOf: {
          "@id": `${SITE_URL}/#website`,
        },
        about: {
          "@id": `${SITE_URL}/#software`,
        },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: absoluteUrl("/opengraph-image"),
          width: 1200,
          height: 630,
        },
      },
      {
        "@type": ["SoftwareApplication", "WebApplication"],
        "@id": `${SITE_URL}/#software`,
        name: SITE_NAME,
        url: SITE_URL,
        image: absoluteUrl("/opengraph-image"),
        description: seo.description,
        applicationCategory: "DesignApplication",
        applicationSubCategory: "Figma plugin for PSD conversion and AI design cleanup",
        operatingSystem: "Web, Figma",
        softwareRequirements: "Figma",
        inLanguage: Object.values(HTML_LANG),
        keywords: SEO_KEYWORDS.join(", "),
        featureList: FEATURE_LIST,
        offers: {
          "@type": "AggregateOffer",
          url: pricingUrl,
          priceCurrency: "USD",
          lowPrice: "0",
          highPrice: String(paidPlans.pro.monthlyCents / 100),
          offerCount: "3",
          offers: [
            {
              "@type": "Offer",
              name: "Free",
              price: "0",
              priceCurrency: "USD",
              url: pricingUrl,
            },
            {
              "@type": "Offer",
              name: paidPlans.basic.name,
              price: String(paidPlans.basic.monthlyCents / 100),
              priceCurrency: "USD",
              url: pricingUrl,
            },
            {
              "@type": "Offer",
              name: paidPlans.pro.name,
              price: String(paidPlans.pro.monthlyCents / 100),
              priceCurrency: "USD",
              url: pricingUrl,
            },
          ],
        },
      },
    ],
  }
}

export function absoluteUrl(path: string) {
  return new URL(path, SITE_URL).toString()
}

export function isLocaleCode(value: string | null | undefined): value is LocaleCode {
  return value === "ko" || value === "en" || value === "ja" || value === "es" || value === "pt-br"
}

export function stringifyJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c")
}

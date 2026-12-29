import type { Metadata } from "next"

import { PIGER_WEB_URL } from "./links"
import { paidPlans } from "./pricing"
import { LOCALE_PATHS, type LocaleCode } from "./locales"

export { LOCALE_PATHS, type LocaleCode }
export { isLocaleCode } from "./locales"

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

export const HTML_LANG: Record<LocaleCode, string> = {
  ko: "ko",
  en: "en",
  ja: "ja",
  es: "es",
  "pt-br": "pt-BR",
  "zh-cn": "zh-CN",
}

export const OPEN_GRAPH_LOCALES: Record<LocaleCode, string> = {
  ko: "ko_KR",
  en: "en_US",
  ja: "ja_JP",
  es: "es_ES",
  "pt-br": "pt_BR",
  "zh-cn": "zh_CN",
}

export const LANGUAGE_ALTERNATES = {
  "ko-KR": LOCALE_PATHS.ko,
  en: LOCALE_PATHS.en,
  "ja-JP": LOCALE_PATHS.ja,
  es: LOCALE_PATHS.es,
  "pt-BR": LOCALE_PATHS["pt-br"],
  "zh-CN": LOCALE_PATHS["zh-cn"],
  "x-default": LOCALE_PATHS.en,
} as const

export const ABSOLUTE_LANGUAGE_ALTERNATES = Object.fromEntries(
  Object.entries(LANGUAGE_ALTERNATES).map(([language, path]) => [language, absoluteUrl(path)]),
)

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
    path: LOCALE_PATHS.ko,
  },
  en: {
    title: "PIGER | PSD to Figma and Figma to PSD plugin",
    description:
      "Export Figma frames as layered PSDs with editable text where supported. Import PSD, AI, EPS, PDF, PPTX, and SVG files into Figma.",
    path: LOCALE_PATHS.en,
  },
  ja: {
    title: "PIGER | Figmaからレイヤー付きPSDへ、PSDからFigmaへ",
    description:
      "Figmaのフレームをレイヤー付きPSDに書き出し、対応するテキストを編集できます。PSD、AI、EPS、PDF、PPTX、SVGの読み込みにも対応。",
    path: LOCALE_PATHS.ja,
  },
  es: {
    title: "PIGER | PSD a Figma y Figma a PSD",
    description:
      "Exporta marcos de Figma a PSD con capas y texto editable cuando sea compatible. Importa archivos PSD, AI, EPS, PDF, PPTX y SVG en Figma.",
    path: LOCALE_PATHS.es,
  },
  "pt-br": {
    title: "PIGER | PSD para Figma e Figma para PSD",
    description:
      "Exporte quadros do Figma para PSD com camadas e texto editável quando compatível. Importe arquivos PSD, AI, EPS, PDF, PPTX e SVG no Figma.",
    path: LOCALE_PATHS["pt-br"],
  },
  "zh-cn": {
    title: "PIGER | Figma 转 PSD，PSD 导入 Figma",
    description:
      "用 PIGER 将 Figma 画框导出为分层 PSD，保留支持的可编辑文本和智能对象。也可以把 PSD、AI、EPS、PDF、PPTX 和 SVG 文件导入 Figma。",
    path: LOCALE_PATHS["zh-cn"],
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

function searchTerms(locale: LocaleCode) {
  return locale === "zh-cn"
    ? ["PIGER", "Figma 插件", "Figma 转 PSD", "PSD 导入 Figma", "导出分层 PSD", "可编辑文本", "图层整理", "AI 文字校对"]
    : SEO_KEYWORDS
}

function features(locale: LocaleCode) {
  return locale === "zh-cn"
    ? [
        "将 PSD、AI、EPS、PDF、PPTX 和 SVG 导入 Figma",
        "整理可编辑的 Figma 图层",
        "导出分层 PSD，保留支持的可编辑文本和智能对象",
        "检查并修正错别字",
        "每个画框导出一份 PSD，可附带 PNG 或 JPG 预览",
        "从图片提取文字和颜色",
        "锐化图片，调整色调",
        "解锁图层，分离组件，拆分长画框，对齐到整数像素",
        "将视频转为 GIF 或 APNG",
      ]
    : FEATURE_LIST
}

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
    keywords: searchTerms(locale),
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    category: locale === "zh-cn" ? "设计工具" : "Design tools",
    classification: locale === "zh-cn" ? "Figma 插件、PSD 转换、AI 辅助设计" : "Figma plugin, PSD conversion, AI design workflow",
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
          alt: locale === "zh-cn" ? "PIGER · 在 Figma 和 PSD 之间转换设计稿" : "PIGER PSD to Figma and Figma to PSD plugin",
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
      "product:keywords": searchTerms(locale).join(", "),
      "ai:summary":
        "PIGER is a Figma plugin and web workflow for PSD to Figma conversion, Figma to PSD export, editable layer cleanup, AI typo checks, and design automation.",
      "ai:features": features(locale).join("; "),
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
        applicationSubCategory: locale === "zh-cn" ? "用于 PSD 转换和 AI 辅助整理的 Figma 插件" : "Figma plugin for PSD conversion and AI design cleanup",
        operatingSystem: "Web, Figma",
        softwareRequirements: "Figma",
        inLanguage: Object.values(HTML_LANG),
        keywords: searchTerms(locale).join(", "),
        featureList: features(locale),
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

export function stringifyJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c")
}

"use client"

import { useState, type ReactNode } from "react"
import { ArrowUpRight, Image as ImageIcon, Layers, SpellCheck } from "lucide-react"
import { FIGMA_PLUGIN_URL } from "@/lib/links"
import type { LocaleCode } from "@/lib/seo"
import type { LandingCopy } from "./landing-copy"
import type content from "./feature-catalog.json"
import ConversionDemo, { AppLogo } from "./ConversionDemo"
import { ToolPreview } from "./PluginPreview"
import BrandArrow from "./BrandArrow"
import FormatGuide from "./FormatGuide"
import ProductFilm from "./ProductFilm"
import type { Guide } from "./format-copy"
import ActionExamples from "./ActionExamples"
import Modal from "./Modal"

type Props = {
  locale: LocaleCode
  sample: ReactNode
  t: LandingCopy
  catalog: typeof content.ko
  guide: Guide
  beta: boolean
  pricing: ReactNode
}

function Features({ t, catalog, locale, beta }: Pick<Props, "t" | "catalog" | "locale" | "beta">) {
  const [which, setWhich] = useState<number | null>(null)
  const tools = [
    { icon: Layers, title: t.layers, info: t.layersInfo, groups: ["layers", "align", "share"] },
    { icon: SpellCheck, title: t.text, info: t.textInfo, groups: ["audit", "text"] },
    { icon: ImageIcon, title: t.image, info: t.imageInfo, groups: ["image", "retouch", "video"] },
  ]
  const close = () => setWhich(null)
  return (
    <>
      <section id="features" className="pg-features pg-container">
        <p className="pg-index">02　/　{t.features}</p>
        <h2>{t.tools}</h2>
        <ToolPreview locale={locale} beta={beta} t={t}>
          <div className="pg-tool-list">
            {tools.map(({ icon: Icon, title, info }, i) => (
              <button key={title} onClick={() => setWhich(i)} aria-haspopup="dialog">
                <Icon />
                <strong>{title}</strong>
                <span>{info}</span>
                <ArrowUpRight />
              </button>
            ))}
          </div>
        </ToolPreview>
      </section>
      {which !== null && (
        <Modal
          title={tools[which].title}
          className="pg-overview pg-action-gallery"
          dismiss={close}
        >
          <ActionExamples
            title={tools[which].title}
            t={t}
            artwork={catalog.artwork}
            blocks={catalog.tools.filter((block) => tools[which].groups.includes(block.group))}
            close={close}
          />
          <a className="pg-start" href={FIGMA_PLUGIN_URL} target="_blank" rel="noreferrer">
            <AppLogo />
            {t.start}
            <ArrowUpRight />
          </a>
        </Modal>
      )}
    </>
  )
}

export default function Landing({ locale, t, catalog, beta, guide, sample, pricing }: Props) {
  return (
    <>
      <div className="pg-hero" id="product">
        <div className="pg-intro">
          <h1 aria-label={locale === "zh-cn" ? "PIGER · Figma 转 PSD" : locale === "pt-br" ? "PIGER · Do Figma ao PSD" : "PIGER · Figma to PSD"}>
            <span>FIG</span>
            <img className="pg-bloom" src="/assets/piger/bloom.webp" alt="" width="410" height="410" />
            <img className="pg-spring" src="/assets/piger/spring.webp" alt="" width="470" height="470" />
            <BrandArrow />
            <span>PSD</span>
          </h1>
          <p>
            {t.hero.split("|").map((part) => (
              <span key={part}>{part}</span>
            ))}
          </p>
          <div className="pg-intro-actions">
            <a className="pg-start" href={FIGMA_PLUGIN_URL} target="_blank" rel="noreferrer" aria-label={t.start}>
              <AppLogo />
              <span className="pg-start-full">{t.start}</span>
              <span className="pg-start-short">{t.try}</span>
              <ArrowUpRight />
            </a>
            <ProductFilm locale={locale} t={t} />
          </div>
          <small>{beta ? t.beta : t.quota}</small>
        </div>
        <ConversionDemo t={t} locale={locale} beta={beta} />
      </div>
      <FormatGuide locale={locale} t={t} guide={guide} catalog={catalog} />
      {sample}
      <Features t={t} catalog={catalog} locale={locale} beta={beta} />
      {pricing}
      <section className="pg-container pg-pogae" id="pogae" aria-labelledby="pogae-title">
        <div>
          <p className="pg-index">04　/　{t.pogae.category}</p>
          <h2 id="pogae-title">
            <svg viewBox="0 0 38 36" aria-hidden="true">
              <path d="M1 26 19 17 37 26 19 35Z" fill="#708aff" />
              <path d="M1 18 19 9 37 18 19 27Z" fill="#b1c0ff" />
              <path d="M1 10 19 1 37 10 19 19Z" fill="#b7ff94" />
            </svg>
            Pogae
          </h2>
          <p className="pg-pogae-intro">{t.pogae.intro}</p>
        </div>
        <img src="/assets/pogae/layouts.svg" width="664" height="352" alt="" loading="lazy" />
        <a className="pg-start" href={locale === "ko" ? "/pogae" : "/pogae?ui=en"} hrefLang={locale === "ko" ? "ko" : "en"}>
          {t.pogae.link}
          <ArrowUpRight aria-hidden="true" />
        </a>
      </section>
    </>
  )
}

"use client"

import { useState, type ReactNode } from "react"
import { ArrowUpRight, Copy, Image as ImageIcon, Layers, SpellCheck, X } from "lucide-react"
import { FIGMA_PLUGIN_URL } from "@/lib/links"
import type { LocaleCode } from "@/lib/seo"
import type { LandingCopy } from "./landing-copy"
import type content from "./feature-catalog.json"
import ConversionDemo, { AppLogo } from "./ConversionDemo"
import BrandArrow from "./BrandArrow"
import FormatGuide from "./FormatGuide"
import ProductFilm from "./ProductFilm"
import type { Guide } from "./format-copy"
import Modal from "./Modal"

type Props = {
  locale: LocaleCode
  t: LandingCopy
  catalog: typeof content.ko
  guide: Guide
  beta: boolean
  pricing: ReactNode
}

function Features({ t, catalog }: Pick<Props, "t" | "catalog">) {
  const [which, setWhich] = useState<number | null>(null)
  const [color, setColor] = useState("#BBFF40")
  const tools = [
    { icon: Layers, title: t.layers, info: t.layersInfo, groups: ["layers", "align", "share"] },
    { icon: SpellCheck, title: t.text, info: t.textInfo, groups: ["audit", "text"] },
    { icon: ImageIcon, title: t.image, info: t.imageInfo, groups: ["image", "generate", "video"] },
  ]
  const close = () => setWhich(null)
  return (
    <>
      <section id="features" className="pg-features pg-container">
        <p className="pg-index">01　/　{t.features}</p>
        <h2>{t.tools}</h2>
        <div className="pg-feature-content">
          <div className="pg-chip-art">
            <img src="/assets/piger/coil.webp" loading="lazy" alt="" width="800" height="800" />
            <button
              aria-label={t.copy}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText("#BBFF40")
                  setColor(t.copied)
                  window.setTimeout(() => setColor("#BBFF40"), 1800)
                } catch {
                  window.prompt(t.copy, "#BBFF40")
                }
              }}
            >
              <svg viewBox="0 0 32 32" aria-hidden="true">
                <path d="M2 2L29 21L16 22L8 30Z" fill="#10110f" stroke="white" strokeWidth="2" />
              </svg>
              <i />
              <span aria-live="polite">{color}</span>
              <Copy />
            </button>
          </div>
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
        </div>
      </section>
      {which !== null && (
        <Modal title={tools[which].title} className="pg-overview" dismiss={close}>
          <header>
            <h2>{tools[which].title}</h2>
            <button onClick={close} aria-label={t.close}>
              <X />
            </button>
          </header>
          {catalog.tools
            .filter((block) => tools[which].groups.includes(block.group))
            .map((block) => (
              <section key={block.group}>
                <h3>{block.title}</h3>
                {block.actions.map((a) => (
                  <p key={a.title}>
                    <strong>{a.title}</strong>
                    {a.description}
                  </p>
                ))}
              </section>
            ))}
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

export default function Landing({ locale, t, catalog, beta, guide, pricing }: Props) {
  return (
    <>
      <div className="pg-hero" id="product">
        <div className="pg-intro">
          <h1 aria-label="PIGER · Figma to PSD">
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
        <ConversionDemo t={t} />
      </div>
      <FormatGuide t={t} guide={guide} catalog={catalog} />
      <Features t={t} catalog={catalog} />
      {pricing}
      <section className="pg-container pg-pogae" id="pogae" aria-labelledby="pogae-title">
        <div>
          <p className="pg-index">03　/　{t.pogae.category}</p>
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

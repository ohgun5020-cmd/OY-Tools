import type { ReactNode } from "react"

import { Download } from "lucide-react"
import { SAMPLE_PSD } from "./handoff-copy"
import { copy } from "./landing-copy"
import { FIGMA_PLUGIN_URL } from "@/lib/links"
import { stringifyJsonLd } from "@/lib/seo"

import { SimpleSiteFooter, SimpleSiteHeader } from "./PolicyPage"

type Cta = {
  label: string
  href: string
  external?: boolean
}

type FeatureBlock = {
  title: string
  body: string
}

type StepBlock = {
  title: string
  body: string
}

type FaqItem = {
  question: string
  answer: string
}

type SeoLandingPageProps = {
  locale: "ko" | "en"
  eyebrow: string
  title: ReactNode
  description: string
  primaryCta?: Cta
  secondaryCta?: Cta
  proofLabel: string
  proofPoints: string[]
  featureTitle: string
  features: FeatureBlock[]
  stepsTitle: string
  steps: StepBlock[]
  comparisonTitle: string
  comparisonIntro: string
  comparisonItems: FeatureBlock[]
  faq: FaqItem[]
  jsonLd: unknown
  finalCtaTitle: string
}

const defaultPrimaryCta: Cta = {
  label: "Open PIGER on Figma",
  href: FIGMA_PLUGIN_URL,
  external: true,
}

const defaultSecondaryCta: Cta = {
  label: "See pricing",
  href: "/pricing",
}

export function SeoLandingPage({
  locale,
  eyebrow,
  title,
  description,
  primaryCta = defaultPrimaryCta,
  secondaryCta = defaultSecondaryCta,
  proofLabel,
  proofPoints,
  featureTitle,
  features,
  stepsTitle,
  steps,
  comparisonTitle,
  comparisonIntro,
  comparisonItems,
  faq,
  jsonLd,
  finalCtaTitle,
}: SeoLandingPageProps) {
  return (
    <main lang={locale} className="min-h-screen bg-white text-[#10110f] break-keep">
      <script
        id="seo-landing-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: stringifyJsonLd(jsonLd) }}
      />
      <SimpleSiteHeader locale={locale} />

      <section className="bg-[#fffdef] px-6 py-16 sm:px-10 sm:py-20">
        <div className="mx-auto grid max-w-[1120px] gap-10 lg:grid-cols-[1fr_380px] lg:items-center">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.18em] text-[#306000]">{eyebrow}</p>
            <h1 className="mt-4 max-w-[760px] text-[40px] font-bold tracking-[-0.045em] leading-[1.12] text-balance sm:text-[58px]">
              {title}
            </h1>
            <p className="mt-6 max-w-[760px] text-[17px] leading-8 text-[#424850] sm:text-[19px]">{description}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <LandingButton cta={primaryCta} primary />
              <LandingButton cta={secondaryCta} />
            </div>
          </div>

          <aside className="rounded-2xl bg-[#10110f] p-7 text-[#fffdef]">
            <p className="text-xs font-black uppercase tracking-[0.16em] text-[#bbff40]">{proofLabel}</p>
            <div className="mt-5 grid gap-3">
              {proofPoints.map((point) => (
                <div key={point} className="flex gap-3 text-base leading-6">
                  <span className="mt-2 size-2 shrink-0 rounded-full bg-[#bbff40]" />
                  <span>{point}</span>
                </div>
              ))}
            </div>
            <a
              download="Loop_01.psd"
              href={SAMPLE_PSD}
              className="mt-7 flex w-fit items-center gap-2 rounded-full bg-[#bbff40] px-4 py-3 text-sm font-bold sm:text-base text-[#10110f] hover:bg-white"
            >
              <Download size={18} aria-hidden="true" /> {copy[locale].download}
            </a>
            <p className="mt-3 text-xs text-[#c3c6bc] sm:text-sm">Loop_01.psd · 1080 × 1350 px · 2.7 MB</p>
          </aside>
        </div>
      </section>

      <section className="px-6 py-14 sm:px-10 sm:py-18">
        <div className="mx-auto max-w-[1120px]">
          <h2 className="text-[30px] font-black leading-tight sm:text-[42px]">{featureTitle}</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {features.map((feature) => (
              <article key={feature.title} className="border-t border-black/20 pt-6">
                <h3 className="text-xl font-black">{feature.title}</h3>
                <p className="mt-3 text-[15px] leading-7 text-[#424850]">{feature.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#10110f] px-6 py-14 text-white sm:px-10 sm:py-18">
        <div className="mx-auto max-w-[1120px]">
          <h2 className="text-[30px] font-black leading-tight sm:text-[42px]">{stepsTitle}</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {steps.map((step, index) => (
              <article key={step.title} className="py-4 pr-4">
                <p className="text-sm font-black text-[#bbff40]">{String(index + 1).padStart(2, "0")}</p>
                <h3 className="mt-4 text-xl font-black">{step.title}</h3>
                <p className="mt-3 text-[15px] leading-7 text-white/75">{step.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-14 sm:px-10 sm:py-18">
        <div className="mx-auto grid max-w-[1120px] gap-8 lg:grid-cols-[360px_1fr] lg:items-start">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.18em] text-[#306000]">
              PSD　/　{copy[locale].workflow}
            </p>
            <h2 className="mt-4 text-[30px] font-black leading-tight sm:text-[40px]">{comparisonTitle}</h2>
            <p className="mt-4 text-[16px] leading-8 text-[#424850]">{comparisonIntro}</p>
          </div>
          <div className="grid gap-3">
            {comparisonItems.map((item) => (
              <div
                key={item.title}
                className="rounded-lg bg-[#fffdef] px-5 py-4 text-[15px] leading-7 text-[#303844]"
              >
                <h3 className="font-bold text-[#10110f]">{item.title}</h3>
                <p>{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#fffdef] px-6 py-14 sm:px-10 sm:py-18">
        <div className="mx-auto max-w-[900px]">
          <h2 className="text-[30px] font-black leading-tight sm:text-[40px]">
            {locale === "ko" ? "자주 묻는 질문" : "FAQ"}
          </h2>
          <div className="mt-7 grid gap-4">
            {faq.map((item) => (
              <article key={item.question} className="rounded-lg bg-white p-6 ring-1 ring-[#e7ecf3]">
                <h3 className="text-lg font-black">{item.question}</h3>
                <p className="mt-3 text-[15px] leading-7 text-[#424850]">{item.answer}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-12 sm:px-10">
        <div className="mx-auto flex max-w-[1120px] flex-col items-start justify-between gap-5 rounded-lg bg-[#10110f] p-6 text-white sm:p-8 md:flex-row md:items-center">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.16em] text-white/70">PIGER</p>
            <h2 className="mt-2 text-[26px] font-black leading-tight sm:text-[34px]">{finalCtaTitle}</h2>
          </div>
          <LandingButton cta={primaryCta} inverted />
        </div>
      </section>

      <SimpleSiteFooter locale={locale} />
    </main>
  )
}

function LandingButton({
  cta,
  primary = false,
  inverted = false,
}: {
  cta: Cta
  primary?: boolean
  inverted?: boolean
}) {
  const className = inverted
    ? "inline-flex h-12 shrink-0 items-center justify-center rounded-full bg-[#bbff40] px-5 text-sm font-bold text-[#10110f] transition hover:-translate-y-0.5"
    : primary
      ? "inline-flex h-12 items-center justify-center rounded-full bg-[#10110f] px-5 text-sm font-bold text-[#fffdef] transition hover:-translate-y-0.5 hover:text-[#bbff40]"
      : "inline-flex h-12 items-center justify-center rounded-full bg-white px-5 text-sm font-bold text-[#111] ring-1 ring-[#dce3ee] transition hover:-translate-y-0.5 hover:text-[#306000]"

  return (
    <a
      href={cta.href}
      target={cta.external ? "_blank" : undefined}
      rel={cta.external ? "noreferrer" : undefined}
      className={className}
    >
      {cta.label}
    </a>
  )
}

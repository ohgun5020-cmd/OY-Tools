"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { ArrowUpRight, Check, Minus, X } from "lucide-react"
import { FIGMA_PLUGIN_URL } from "@/lib/links"
import { formatUsd, maxDiscountPercent, paidPlans, type BillingPricePlan } from "@/lib/pricing"
import type { getPricingOptions } from "@/lib/paddle"
import type { LocaleCode } from "@/lib/seo"
import type { LandingCopy } from "./landing-copy"
import type catalog from "./feature-catalog.json"
import { checkout } from "./checkout"
import Modal from "./Modal"

export type PricingOptions = ReturnType<typeof getPricingOptions>

type Props = {
  locale: LocaleCode
  t: LandingCopy
  plans: typeof catalog.ko.plans
  billing: PricingOptions
  beta: boolean
  standalone?: boolean
}

const art = { free: "bloom", basic: "spring", pro: "flux" }

export default function Pricing({ locale, t, plans, billing, beta, standalone }: Props) {
  const p = t.plans
  const preview = !billing.yearly.basic || !billing.yearly.pro
  const requestedPeriod = useSearchParams().get("billing")
  const [yearly, setYearly] = useState(
    requestedPeriod === "yearly" || (requestedPeriod !== "monthly" && !preview),
  )
  const [compare, setCompare] = useState(false)
  const [pending, setPending] = useState<BillingPricePlan | null>(null)
  const [error, setError] = useState(false)
  const Heading = standalone ? "h1" : "h2"
  const [before, highlight, after] = p.title.replace("{n}", String(maxDiscountPercent)).split("|")
  const usd = (cents: number) => formatUsd(cents, locale)
  const changePeriod = (annual: boolean) => {
    setError(false)
    setYearly(annual)
  }
  const start = async (plan: BillingPricePlan) => {
    if (pending) return
    setError(false)
    setPending(plan)
    try {
      await checkout(plan, locale)
    } catch {
      setError(true)
    } finally {
      setPending(null)
    }
  }

  const offers = (["free", "basic", "pro"] as const).map((key, index) => {
    const { name, features } = plans[index]
    if (key === "free") {
      const included = beta ? [...p.betaFeatures, ...features] : [t.quota, ...features]
      return { key, name, price: usd(0), included, summary: included.slice(0, 3), id: null }
    }
    const plan = paidPlans[key]
    const count = yearly ? plan.yearlyExports : plan.monthlyExports
    const quota = (yearly ? p.perYear : p.perMonth).replace("{n}", count.toLocaleString(locale))
    const id: BillingPricePlan = yearly ? `${key}_yearly` : key
    return {
      key,
      name,
      id,
      available: yearly ? billing.yearly[key] : billing.monthly[key],
      price: usd(yearly ? plan.monthlyEquivalentCents : plan.monthlyCents),
      reference: yearly ? usd(plan.monthlyCents) : null,
      comparison: yearly
        ? p.total.replace("{price}", usd(plan.yearlyCents)).replace("{save}", usd(plan.savedCents))
        : p.equivalent.replace("{price}", usd(plan.monthlyEquivalentCents)),
      discount: p.discount.replace("{n}", String(plan.discountPercent)),
      summary: [quota, ...(key === "basic" ? p.basicFeatures : p.proFeatures)],
      included: [quota, ...features],
    }
  })

  function featureList(offer: (typeof offers)[number], expanded = false) {
    return (
      <ul>
        {(expanded ? offer.included : offer.summary).map((feature) => {
          const excluded = offer.key === "free" && beta && feature === p.betaFeatures[2]
          return (
            <li key={feature}>
              {excluded ? <Minus aria-hidden="true" /> : <Check aria-hidden="true" />}
              {feature}
            </li>
          )
        })}
      </ul>
    )
  }

  return (
    <section className="pg-pricing" id="pricing" aria-labelledby="pg-pricing-title">
      <div className="pg-container">
        <p className="pg-index">{standalone ? "PIGER" : "03"}　/　{t.pricing}</p>
        <div className="pg-price-head">
          <Heading id="pg-pricing-title">
            {before}
            <mark>
              {highlight}
              <i aria-hidden="true" />
              <svg viewBox="0 0 32 38" aria-hidden="true">
                <path d="M2 2L29 24L15 24L7 35Z" fill="currentColor" stroke="var(--paper)" strokeWidth="2" />
              </svg>
            </mark>
            {after}
          </Heading>
          <div className="pg-period" role="group" aria-label={p.billing}>
            <button disabled={!!pending} aria-pressed={!yearly} onClick={() => changePeriod(false)}>
              {p.monthly}
            </button>
            <button disabled={!!pending} aria-pressed={yearly} onClick={() => changePeriod(true)}>
              {!billing.yearly.basic && !billing.yearly.pro ? p.preview : p.yearly}
            </button>
          </div>
        </div>
        <div className="pg-plans" aria-live="polite">
          {offers.map((offer) => (
            <article key={offer.key} className={`pg-plan pg-plan-${offer.key}`} aria-labelledby={`plan-${offer.key}`}>
              <header>
                <h3 id={`plan-${offer.key}`}>{offer.name}</h3>
                <p>{p[offer.key]}</p>
                <img src={`/assets/piger/${art[offer.key]}.webp`} width="100" height="100" loading="lazy" alt="" />
              </header>
              <div className="pg-amount">
                <strong>{offer.price}</strong>
                <span>/ {t.month}</span>
                {offer.reference && (
                  <s>
                    <span className="sr-only">{p.monthly} </span>
                    {offer.reference}
                  </s>
                )}
              </div>
              <p className="pg-plan-compact">
                {offer.summary[0]}
                {offer.id ? (
                  <span> · {offer.key === "basic" ? t.layers : p.proShort}</span>
                ) : (
                  beta && <span> · {p.betaFeatures[1]}</span>
                )}
              </p>
              <p className="pg-saving">
                {offer.id ? <><b>{offer.discount}</b> {offer.comparison}</> : p.noCard}
              </p>
              {featureList(offer)}
              {!offer.id ? (
                <a className="pg-plan-action" href={FIGMA_PLUGIN_URL} target="_blank" rel="noreferrer">
                  {t.try} <ArrowUpRight aria-hidden="true" />
                </a>
              ) : billing.subscribed ? (
                <a className="pg-plan-action" href="/dashboard#billing">
                  {p.manage} <ArrowUpRight aria-hidden="true" />
                </a>
              ) : (
                <button
                  className="pg-plan-action"
                  disabled={!!pending || !offer.available}
                  aria-busy={pending === offer.id}
                  onClick={() => start(offer.id)}
                >
                  {pending === offer.id
                    ? t.pending
                    : !offer.available
                      ? yearly ? p.previewPrice : p.unavailable
                      : p.choose.replace("{plan}", offer.name)}
                  {offer.available && <ArrowUpRight aria-hidden="true" />}
                </button>
              )}
            </article>
          ))}
        </div>
        {error && <p role="alert" className="pg-error">{t.error}</p>}
        <div className="pg-price-note">
          <div>
            {!billing.subscribed && !billing.monthly.basic && !billing.monthly.pro && (
              <p><strong>{p.unavailableNote}</strong></p>
            )}
            <p>{p.scope}</p>
            {!yearly && <p>{p.trial}</p>}
            <p>{preview && <strong>{p.previewNote} </strong>}{p.terms}</p>
            <p>{p.renewal}</p>
          </div>
          <button onClick={() => setCompare(true)} aria-haspopup="dialog">
            {t.learn} <ArrowUpRight aria-hidden="true" />
          </button>
        </div>
        {compare && (
          <Modal title={t.learn} className="pg-overview pg-price-details" dismiss={() => setCompare(false)}>
            <header>
              <h2>{t.learn}</h2>
              <button onClick={() => setCompare(false)} aria-label={t.close}><X /></button>
            </header>
            {offers.map((offer) => (
              <section key={offer.key}>
                <h3>
                  {offer.name}
                  <span>{offer.price} / {t.month}</span>
                </h3>
                {offer.id && yearly && (
                  <p>{offer.comparison} · {offer.discount}{!offer.available && " · " + p.previewPrice}</p>
                )}
                {offer.id && !yearly && <p>{p.trial}</p>}
                {featureList(offer, true)}
              </section>
            ))}
          </Modal>
        )}
      </div>
    </section>
  )
}

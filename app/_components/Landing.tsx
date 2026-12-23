"use client"

import { useState } from "react"
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Globe,
  Image as ImageIcon,
  Layers,
  Menu,
  SpellCheck,
  X,
} from "lucide-react"
import { FIGMA_PLUGIN_URL } from "@/lib/links"
import type { LocaleCode } from "@/lib/seo"
import { languages, type LandingCopy } from "./landing-copy"
import type content from "./feature-catalog.json"
import ConversionDemo, { AppLogo } from "./ConversionDemo"
import BrandArrow from "./BrandArrow"
import FormatGuide from "./FormatGuide"
import ProductFilm from "./ProductFilm"
import type { Guide } from "./format-copy"
import Modal from "./Modal"
import { checkout } from "./checkout"

type Props = {
  locale: LocaleCode
  t: LandingCopy
  catalog: typeof content.ko
  guide: Guide
  user: { name: string; avatar: string | null; admin: boolean } | null
  beta: boolean
}

function Wordmark() {
  return <img src="/assets/piger-wordmark.svg" alt="PIGER" className="pg-brand" width="1114" height="221" />
}

function Account({ user, t }: Pick<Props, "user" | "t">) {
  return user ? (
    <>
      {user.admin && <a href="/admin">Admin</a>}
      <a className="pg-login" href="/dashboard" title={t.dashboard}>
        {user.avatar && <img src={user.avatar} alt="" width="24" height="24" referrerPolicy="no-referrer" />}
        <span>{user.name || t.dashboard}</span>
      </a>
      <form action="/auth/logout" method="post">
        <button>{t.logout}</button>
      </form>
    </>
  ) : (
    <a className="pg-login" href="/login">
      {t.login}
    </a>
  )
}

function Header({ locale, t, user }: Pick<Props, "locale" | "t" | "user">) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const nav = (
    <>
      <a href="#features" onClick={close}>
        {t.features}
      </a>
      <a href="#pricing" onClick={close}>
        {t.pricing}
      </a>
    </>
  )
  return (
    <header className="pg-nav">
      <a href="#top">
        <Wordmark />
      </a>
      <nav>{nav}</nav>
      <button
        className="pg-globe"
        aria-label={t.language + " · " + t.name}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
      >
        <Globe />
        {t.code}
        <ChevronDown />
      </button>
      <div className="pg-members">
        <Account user={user} t={t} />
      </div>
      <button className="pg-hamburger" aria-label={t.menu} onClick={() => setOpen(true)} aria-haspopup="dialog">
        <Menu />
      </button>
      {open && (
        <Modal title={t.language} className="pg-menu" dismiss={close}>
          <div>
            <Wordmark />
            <button onClick={close} aria-label={t.close}>
              <X />
            </button>
          </div>
          <nav>
            <h2>{t.language}</h2>
            <div>
              {Object.entries(languages).map(([key, name]) => (
                <a
                  key={key}
                  href={(key === "ko" ? "/" : "/" + key) + "?lang=" + key}
                  hrefLang={key}
                  lang={key}
                  aria-current={key === locale ? "page" : undefined}
                >
                  <small>{key.toUpperCase()}</small>
                  {name}
                  {key === locale ? <Check aria-label={t.current} /> : <ArrowUpRight />}
                </a>
              ))}
              <div className="pg-mobile-links">
                {nav}
                <Account user={user} t={t} />
                {!user && <a href="/signup">{t.signup}</a>}
              </div>
            </div>
          </nav>
        </Modal>
      )}
    </header>
  )
}

function Pricing({ t, locale, beta, catalog }: Pick<Props, "t" | "locale" | "beta" | "catalog">) {
  const [compare, setCompare] = useState(false)
  const [pending, setPending] = useState("")
  const [error, setError] = useState("")
  const start = async (key: "basic" | "pro") => {
    if (pending) return
    setError("")
    setPending(key)
    try {
      await checkout(key, locale)
    } catch {
      setError(t.error)
    } finally {
      setPending("")
    }
  }
  const amounts = [0, 2, 5].map((n) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n),
  )
  return (
    <section className="pg-pricing" id="pricing">
      <div className="pg-container">
        <p className="pg-index">02　/　{t.pricing}</p>
        <h2>{t.planTitle}</h2>
        <div className="pg-plans">
          {(["free", "basic", "pro"] as const).map((key, i) => {
            const row = (
              <>
                <strong>{["Free", "Basic", "Pro"][i]}</strong>
                <span>{pending === key ? t.pending : key === "free" && !beta ? t.quota : t[key]}</span>
                <b>
                  {amounts[i]} / {t.month}
                </b>
                <ArrowUpRight />
              </>
            )
            return key === "free" ? (
              <a key={key} href={FIGMA_PLUGIN_URL} target="_blank" rel="noreferrer">
                {row}
              </a>
            ) : (
              <button key={key} disabled={!!pending} aria-busy={pending === key} onClick={() => start(key)}>
                {row}
              </button>
            )
          })}
        </div>
        {error && (
          <p role="alert" className="pg-error">
            {error}
          </p>
        )}
        <div className="pg-price-note">
          <span>{beta ? t.beta : t.quota}</span>
          <button onClick={() => setCompare(true)} aria-haspopup="dialog">
            {t.learn} <ArrowUpRight />
          </button>
        </div>
        {compare && (
          <Modal title={t.learn} className="pg-overview pg-price-details" dismiss={() => setCompare(false)}>
            <header>
              <h2>{t.learn}</h2>
              <button onClick={() => setCompare(false)} aria-label={t.close}>
                <X />
              </button>
            </header>
            {catalog.plans.map(({ name, features }, i) => (
              <section key={name}>
                <h3>
                  {name}{" "}
                  <span>
                    {amounts[i]} / {t.month}
                  </span>
                </h3>
                <ul>
                  {i === 0 && (
                    <li>
                      <Check />
                      {beta ? t.free : t.quota}
                    </li>
                  )}
                  {features.map((feature) => (
                    <li key={feature}>
                      <Check />
                      {feature}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </Modal>
        )}
        <a className="pg-mobile-cta" href={FIGMA_PLUGIN_URL} target="_blank" rel="noreferrer">
          {t.try} <ArrowUpRight />
        </a>
      </div>
    </section>
  )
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

export default function Landing({ locale, t, user, catalog, beta, guide }: Props) {
  return (
    <main className="piger-site" id="top" lang={locale}>
      <Header locale={locale} t={t} user={user} />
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
      <Pricing locale={locale} t={t} beta={beta} catalog={catalog} />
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
      <footer className="pg-container pg-footer">
        <a href="#top">
          <Wordmark />
        </a>
        <nav>
          <a href="/terms">{t.terms}</a>
          <a href="/privacy">{t.privacy}</a>
          <a href="/refund-policy">{t.refund}</a>
          <a href="mailto:min.ai.labs@gmail.com">{t.contact}</a>
        </nav>
        <div>
          <a href="/psd-export">PSD Export</a>
          <a href="/psd-converter">PSD 변환</a>
          <a href={locale === "ko" ? "/makeit" : locale === "es" ? "/makeit/es-419" : "/makeit/en"}>
            {locale === "ko" ? "메이크잇컴퍼니" : "Make It Company"}
          </a>
          <a href="#product">{t.product}</a>
          {!user && <a href="/signup">{t.signup}</a>}
          <a href="mailto:min.ai.labs@gmail.com">min.ai.labs@gmail.com</a>
        </div>
        <small>© PIGER</small>
        <p lang="en">
          PIGER is an independent product and is not affiliated with, endorsed by, or sponsored by Figma, Adobe, or
          any related companies.
        </p>
      </footer>
    </main>
  )
}

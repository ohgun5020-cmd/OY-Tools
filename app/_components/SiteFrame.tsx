"use client"

import { useState, useSyncExternalStore, type ReactNode } from "react"
import { ArrowUpRight, Check, ChevronDown, Globe, Menu, X } from "lucide-react"
import { LOCALE_PATHS, type LocaleCode } from "@/lib/seo"
import { languages, type LandingCopy } from "./landing-copy"
import Modal from "./Modal"

type Props = {
  locale: LocaleCode
  t: LandingCopy
  user: { name: string; avatar: string | null; admin: boolean } | null
}

function Wordmark() {
  return <img src="/assets/piger-wordmark.svg" alt="PIGER" className="pg-brand" width="1114" height="221" />
}

function Account({ user, t }: Pick<Props, "user" | "t">) {
  return user ? (
    <>
      {user.admin && <a href="/admin">{t.code === "ZH" ? "管理后台" : "Admin"}</a>}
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

function subscribeToScroll(update: () => void) {
  window.addEventListener("scroll", update, { passive: true })
  return () => window.removeEventListener("scroll", update)
}

function Header({ locale, t, user, home }: Props & { home: string }) {
  const scrolled = useSyncExternalStore(subscribeToScroll, () => window.scrollY > 0, () => false)
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  const nav = (
    <>
      <a href={home + "#sample"} onClick={close}>
        {t.sample}
      </a>
      <a href={home + "#features"} onClick={close}>
        {t.features}
      </a>
      <a href="#pricing" onClick={close}>
        {t.pricing}
      </a>
    </>
  )
  return (
    <header className="pg-nav" data-scrolled={scrolled}>
      <div className="pg-nav-inner">
        <a href={home || "#top"}>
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
      </div>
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
                  href={(home ? "/pricing" : LOCALE_PATHS[key as LocaleCode]) + "?lang=" + key}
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

export default function SiteFrame({
  locale,
  t,
  user,
  pricingOnly,
  children,
}: Props & { pricingOnly: boolean; children: ReactNode }) {
  const home = pricingOnly ? LOCALE_PATHS[locale] : ""
  const portuguese = locale === "pt-br"
  const chinese = locale === "zh-cn"
  return (
    <main className="piger-site" id="top" lang={locale}>
      <Header locale={locale} t={t} user={user} home={home} />
      {children}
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
          <a href="/psd-export" hrefLang="en">{chinese ? "导出 PSD（英文）" : portuguese ? "Exportar PSD (inglês)" : "PSD Export"}</a>
          <a href="/psd-converter" hrefLang="ko">{chinese ? "转换 PSD（韩文）" : portuguese ? "Converter PSD (coreano)" : "PSD 변환"}</a>
          <a href={home + "#product"}>{t.product}</a>
          {!user && <a href="/signup">{t.signup}</a>}
          <a href="mailto:min.ai.labs@gmail.com">min.ai.labs@gmail.com</a>
        </div>
        <small>© PIGER</small>
        <p lang={chinese ? "zh-CN" : portuguese ? "pt-BR" : "en"}>
          {chinese
            ? "PIGER 是独立产品，与 Figma、Adobe 及其关联公司无隶属关系，也未获其背书或赞助。"
            : portuguese
            ? "O PIGER é um produto independente, sem vínculo, apoio ou patrocínio da Figma, da Adobe ou de empresas relacionadas."
            : "PIGER is an independent product and is not affiliated with, endorsed by, or sponsored by Figma, Adobe, or any related companies."}
        </p>
      </footer>
    </main>
  )
}

import { ArrowUp, Check, ChevronDown, Globe } from "lucide-react"
import { accountLocale } from "@/lib/account-routes"
import { LOCALE_PATHS, LOCALES, type LocaleCode } from "@/lib/locales"
import { POLICY_SLUGS, policyPath, type PolicySlug } from "@/lib/policy-paths"
import { buildPolicyMetadata } from "@/lib/policy-seo"
import { HTML_LANG, absoluteUrl, stringifyJsonLd } from "@/lib/seo"
import { copy, languages } from "./landing-copy"
import { policies, policyDate, supportEmail } from "./policies/documents"
import { guideLabels, independence, policyLabels } from "./policies/labels"
import styles from "./policies/policy.module.css"

type Navigation = { locale: LocaleCode; slug?: PolicySlug }

function Wordmark({ locale }: Navigation) {
  return (
    <a className={styles.brand} href={LOCALE_PATHS[locale]}>
      <img src="/assets/piger-wordmark.svg" alt="PIGER" width={108} height={22} />
    </a>
  )
}

function GuideLinks({ locale }: Navigation) {
  const [exportLabel, converterLabel] = guideLabels[locale]
  return (
    <>
      <a hrefLang="en" href="/psd-export">{exportLabel}</a>
      <a hrefLang="ko" href="/psd-converter">{converterLabel}</a>
    </>
  )
}

function PolicyLinks({ locale, slug }: Navigation) {
  const t = copy[locale]
  return (
    <nav className={styles.links} aria-label={policyLabels[locale].policies}>
      {POLICY_SLUGS.map((key) => (
        <a key={key} href={policyPath(locale, key)} aria-current={key === slug ? "page" : undefined}>
          {key === "refund-policy" ? t.refund : t[key]}
        </a>
      ))}
    </nav>
  )
}

function LanguageMenu({ locale, slug }: Required<Navigation>) {
  const label = copy[locale].language
  return (
    <div className={styles.language}>
      <button type="button" popoverTarget="policy-languages" aria-label={label + " · " + languages[locale]}>
        <Globe size={17} aria-hidden="true" />
        {languages[locale]}
        <ChevronDown size={15} aria-hidden="true" />
      </button>
      <nav id="policy-languages" popover="auto" aria-label={label} className={styles.menu}>
        {LOCALES.map((code) => (
          <a
            key={code}
            href={policyPath(code, slug)}
            hrefLang={HTML_LANG[code]}
            lang={HTML_LANG[code]}
            aria-current={code === locale ? "true" : undefined}
          >
            {languages[code]}
            {code === locale && <Check size={17} aria-hidden="true" />}
          </a>
        ))}
      </nav>
    </div>
  )
}

export function SimpleSiteHeader({ locale, slug }: Navigation) {
  return (
    <header className={styles.header}>
      <div className={styles.wrap}>
        <div className={styles.bar}>
          <Wordmark locale={locale} />
          {!slug && (
            <nav className={styles.guides}>
              <GuideLinks locale={locale} />
            </nav>
          )}
          <a className={styles.price} href={"/pricing?lang=" + locale}>{copy[locale].pricing}</a>
          {slug && <LanguageMenu locale={locale} slug={slug} />}
        </div>
        <PolicyLinks locale={locale} slug={slug} />
      </div>
    </header>
  )
}

export function SimpleSiteFooter({ locale, slug }: Navigation) {
  return (
    <footer className={styles.footer}>
      <div className={styles.wrap}>
        <div className={styles.footerRow}>
          <Wordmark locale={locale} />
          <PolicyLinks locale={locale} slug={slug} />
          <a href={"mailto:" + supportEmail}>{supportEmail}</a>
        </div>
        <div className={styles.guides}>
          <GuideLinks locale={locale} />
          <a href={"/pricing?lang=" + locale}>{copy[locale].pricing}</a>
          <a href={"mailto:" + supportEmail}>{copy[locale].contact}</a>
        </div>
        <p>{independence[locale]}</p>
      </div>
    </footer>
  )
}

function Paragraph({ text }: { text: string }) {
  const [before, after] = text.split(supportEmail)
  if (after === undefined) return <p>{text}</p>
  return <p>{before}<a href={"mailto:" + supportEmail}>{supportEmail}</a>{after}</p>
}

export async function policyMetadata(slug: PolicySlug) {
  const locale = await accountLocale()
  return buildPolicyMetadata(locale, slug, policies[locale][slug])
}

export async function PolicyPage({ slug }: { slug: PolicySlug }) {
  const locale = await accountLocale()
  const labels = policyLabels[locale]
  const { title, intro, sections } = policies[locale][slug]
  const updated = new Intl.DateTimeFormat(HTML_LANG[locale], { dateStyle: "long", timeZone: "UTC" })
    .format(new Date(policyDate + "T00:00:00Z"))
  const contents = (
    <nav className={styles.contents} aria-label={labels.contents}>
      <h2>{labels.contents}</h2>
      <ol>
        {sections.map(({ heading }, i) => (
          <li key={heading}>
            <a href={"#section-" + (i + 1)}>
              <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>{heading}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
  const data = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: title,
    description: intro,
    url: absoluteUrl(policyPath(locale, slug)),
    inLanguage: HTML_LANG[locale],
    dateModified: policyDate,
    publisher: { "@type": "Organization", name: "PIGER" },
  }

  return (
    <div id="top" lang={HTML_LANG[locale]} className={styles.document}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: stringifyJsonLd(data) }} />
      <SimpleSiteHeader locale={locale} slug={slug} />
      <main className={styles.wrap}>
        <header className={styles.title}>
          <h1>{title}</h1>
          <p>{intro}</p>
          <div>{labels.updated} <time dateTime={policyDate}>{updated}</time></div>
        </header>
        <div className={styles.body}>
          {contents}
          <details className={styles.mobileContents}>
            <summary>{labels.contents}</summary>
            {contents}
          </details>
          <article aria-label={title}>
            {sections.map(({ heading, paras, bullets }, i) => (
              <section id={"section-" + (i + 1)} key={heading}>
                <h2>{i + 1}. {heading}</h2>
                {paras.map((text) => <Paragraph key={text} text={text} />)}
                {bullets && <ul>{bullets.map((item) => <li key={item}>{item}</li>)}</ul>}
              </section>
            ))}
            <a className={styles.top} href="#top">{labels.top}<ArrowUp size={16} aria-hidden="true" /></a>
          </article>
        </div>
      </main>
      <SimpleSiteFooter locale={locale} slug={slug} />
    </div>
  )
}

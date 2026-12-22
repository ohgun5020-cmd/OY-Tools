import type { Metadata } from "next"
import { redirect } from "next/navigation"
import {
  ArrowUpRight,
  ChevronDown,
  CircleHelp,
  CreditCard,
  FileText,
  Info,
  Mail,
  ReceiptText,
  RefreshCw,
  XCircle,
} from "lucide-react"
import { isAdminUser } from "@/lib/admin"
import { getCurrentUser, getPsdUsage, getUserStats } from "@/lib/auth"
import { LOCALE_PATHS } from "@/lib/seo"
import { accountLocale, authPath } from "@/lib/account-routes"
import { FIGMA_PLUGIN_URL } from "@/lib/links"
import AccountHeader from "../_components/account/AccountHeader"
import { dashboardCopy } from "./dashboard-copy"
import "./dashboard.css"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function generateMetadata(): Promise<Metadata> {
  const t = dashboardCopy[await accountLocale()]
  return { title: t.title + " | PIGER", description: t.intro, robots: { index: false, follow: false } }
}

function lookup(dict: Record<string, string>, key: string) {
  return Object.hasOwn(dict, key) ? dict[key] : key
}

export default async function DashboardPage() {
  const locale = await accountLocale()
  const t = dashboardCopy[locale]
  const user = await getCurrentUser(locale)
  if (!user) redirect(authPath("login", "/dashboard"))

  const usage = getPsdUsage(user)
  const { activeSessions } = getUserStats(user.id)
  const hasBilling = Boolean(user.billingCustomerId || user.billingPortalUrl)
  const free = user.plan === "free" && !user.billingSubscriptionId
  const numbers = new Intl.NumberFormat(t.dateLocale)
  const count = (v: number) => t.count.replace("{n}", numbers.format(v))
  const date = (iso: string, withTime = false) => {
    if (!Number.isFinite(Date.parse(iso))) return t.unknown
    return (
      new Intl.DateTimeFormat(t.dateLocale, {
        timeZone: "Asia/Seoul",
        dateStyle: "medium",
        ...(withTime ? { timeStyle: "short" as const } : {}),
      }).format(new Date(iso)) + (withTime ? " KST" : "")
    )
  }
  const support =
    "mailto:min.ai.labs@gmail.com?" +
    new URLSearchParams({
      subject: "PIGER · " + t.support,
      body: [t.provider + " · " + user.email, t.purchase, t.order, "", t.issue, ""].join("\n"),
    })
      .toString()
      .replaceAll("+", "%20")
  const portalLinks = [
    { action: "overview", label: t.overview, Icon: ReceiptText },
    { action: "update-payment", label: t.update, Icon: CreditCard },
    { action: "cancel", label: t.cancel, Icon: XCircle },
  ] as const
  const amount = usage.remaining === null ? t.limitless : count(usage.remaining)
  const plan = lookup(t.plan, user.plan)
  const status = lookup(t.status, user.planStatus)
  const isBeta = usage.freeBetaUnlimited
  return (
    <main className="piger-account ac-dashboard">
      <AccountHeader page="dashboard" locale={locale} admin={isAdminUser(user)} />
      <div className="db-wrap">
        <header className="db-title">
          <h1>{t.title}</h1>
          <a className="ac-primary" href={FIGMA_PLUGIN_URL} target="_blank" rel="noreferrer">
            <img src="/assets/piger/figma.svg" alt="" />
            {t.open}
            <ArrowUpRight />
          </a>
        </header>
        <div className="db-overview">
          <section id="usage" className="db-usage">
            <div className="db-art" aria-hidden="true">
              <img src="/assets/piger/coil.webp" alt="" fetchPriority="high" />
            </div>
            <div className="db-balance">
              <h2>
                {t.exports}
                <span>{t.periods[usage.period]}</span>
              </h2>
              <div className="db-amount">
                <strong>{amount}</strong>
                {!usage.unlimited && <span>{t.left}</span>}
              </div>
              {isBeta && <p>{t.beta}</p>}
            </div>
            <div className="db-meter">
              {usage.limit !== null && (
                <progress
                  max={usage.limit}
                  value={Math.min(usage.used, usage.limit)}
                  aria-label={t.exports + " · " + t.used}
                />
              )}
              <div>
                <span>
                  {t.used}{" "}
                  <b>
                    {usage.limit === null
                      ? count(usage.used)
                      : numbers.format(usage.used) + " / " + count(usage.limit)}
                  </b>
                </span>
                <span>
                  <RefreshCw />
                  {usage.resetsAt ? t.reset + " · " + date(usage.resetsAt, true) : t.noReset}
                </span>
              </div>
            </div>
          </section>
          <section className="db-panel db-account">
            <h2>{t.account}</h2>
            <div className="db-profile">
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt="" referrerPolicy="no-referrer" />
              ) : (
                <i aria-hidden="true">{Array.from(user.name)[0]?.toUpperCase()}</i>
              )}
              <div>
                <strong>{user.name}</strong>
                <span>{user.email}</span>
              </div>
            </div>
            <dl>
              <div>
                <dt>{t.method}</dt>
                <dd>{user.provider === "google" ? "Google" : t.provider}</dd>
              </div>
              <div>
                <dt>{t.active}</dt>
                <dd>{t.sessionCount.replace("{n}", numbers.format(activeSessions))}</dd>
              </div>
              <div>
                <dt>{t.joined}</dt>
                <dd>{date(user.createdAt)}</dd>
              </div>
            </dl>
          </section>
        </div>
        <section className="db-panel db-plan" id="billing">
          <h2>{t.billingTitle}</h2>
          <div className="db-plan-overview">
            <div className="db-plan-icon">
              <img src="/assets/piger/bloom.webp" alt="" />
            </div>
            <div className="db-plan-label">
              <div>
                <strong aria-label={t.activePlan + " · " + plan}>{plan}</strong>
                <span data-status={user.planStatus}>{status}</span>
              </div>
              <p>{hasBilling ? t.portal : free ? t.freeInfo : t.manual}</p>
            </div>
            {user.planRenewsAt && (
              <div className="db-renew">
                {t.renew}
                <strong>{date(user.planRenewsAt)}</strong>
              </div>
            )}
            <a href={LOCALE_PATHS[locale] + "#pricing"} className="db-pricing">
              {t.view}
              <ArrowUpRight />
            </a>
          </div>
          {hasBilling && (
            <div className="db-payments">
              {portalLinks.map(({ action, label, Icon }) => (
                <form key={action} action="/api/billing/portal" method="post">
                  <input type="hidden" name="action" value={action} />
                  <button>
                    <Icon />
                    {label}
                    <ArrowUpRight />
                  </button>
                </form>
              ))}
            </div>
          )}
        </section>
        <div className="db-help">
          <details>
            <summary>
              <Info />
              {t.policy}
              <ChevronDown />
            </summary>
            <ul>
              <li>{t.perFile}</li>
              {isBeta && <li>{t.beta}</li>}
              {t.policyList.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </details>
          <details>
            <summary>
              <CircleHelp />
              {t.help}
              <ChevronDown />
            </summary>
            <p>{t.paymentHelp}</p>
            <a href={support}>
              {t.support}
              <ArrowUpRight />
            </a>
          </details>
        </div>
        <footer>
          <a href="/refund-policy">
            <FileText />
            {t.refund}
          </a>
          <a href={support}>
            <Mail />
            {t.support}
          </a>
        </footer>
      </div>
    </main>
  )
}

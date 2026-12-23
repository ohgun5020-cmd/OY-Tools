import { getCurrentUser } from "@/lib/auth"
import { isAdminUser } from "@/lib/admin"
import { FREE_ACCOUNT_BETA_PERIOD_ACTIVE } from "@/lib/beta-flags"
import type { LocaleCode } from "@/lib/seo"
import { copy } from "./landing-copy"
import { guides } from "./format-copy"
import catalog from "./feature-catalog.json"
import Landing from "./Landing"
import PsdSample from "./PsdSample"
import "./landing.css"
import "./format-guide.css"
import "./film.css"

export default async function Home({ locale }: { locale: LocaleCode }) {
  const user = await getCurrentUser(locale)
  return (
    <Landing
      locale={locale}
      sample={<PsdSample locale={locale} />}
      t={copy[locale]}
      guide={guides[locale]}
      catalog={catalog[locale]}
      user={user ? { name: user.name, avatar: user.avatarUrl, admin: isAdminUser(user) } : null}
      beta={FREE_ACCOUNT_BETA_PERIOD_ACTIVE}
    />
  )
}

import { getCurrentUser } from "@/lib/auth"
import { isAdminUser } from "@/lib/admin"
import { FREE_ACCOUNT_BETA_PERIOD_ACTIVE } from "@/lib/beta-flags"
import { getPricingOptions } from "@/lib/paddle"
import type { LocaleCode } from "@/lib/seo"
import { copy } from "./landing-copy"
import { guides } from "./format-copy"
import catalog from "./feature-catalog.json"
import Landing from "./Landing"
import Pricing from "./Pricing"
import PsdSample from "./PsdSample"
import SiteFrame from "./SiteFrame"
import "./landing.css"
import "./format-guide.css"
import "./film.css"

export default async function Home({ locale, pricingOnly = false }: { locale: LocaleCode; pricingOnly?: boolean }) {
  const user = await getCurrentUser(locale)
  const t = copy[locale]
  const beta = FREE_ACCOUNT_BETA_PERIOD_ACTIVE
  const pricing = (
    <Pricing
      standalone={pricingOnly}
      locale={locale}
      t={t}
      beta={beta}
      plans={catalog[locale].plans}
      billing={getPricingOptions(user)}
    />
  )
  return (
    <SiteFrame
      locale={locale}
      t={t}
      pricingOnly={pricingOnly}
      user={user ? { name: user.name, avatar: user.avatarUrl, admin: isAdminUser(user) } : null}
    >
      {pricingOnly ? pricing : (
        <Landing
          locale={locale}
          t={t}
          guide={guides[locale]}
          catalog={catalog[locale]}
          beta={beta}
          sample={<PsdSample locale={locale} />}
          pricing={pricing}
        />
      )}
    </SiteFrame>
  )
}

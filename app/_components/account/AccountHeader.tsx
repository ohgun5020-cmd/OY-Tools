import { ArrowUpRight, LogOut, ShieldCheck } from "lucide-react"
import { LOCALE_PATHS, type LocaleCode } from "@/lib/seo"
import { copy } from "../landing-copy"
import { logoutAction } from "../../auth/actions"
import { authCopy } from "./auth-copy"
import LanguagePicker from "./LanguagePicker"
import "./account.css"

type Props = { locale: LocaleCode; page: "login" | "signup" | "dashboard"; admin?: boolean }

export default function AccountHeader({ locale, page, admin }: Props) {
  const t = authCopy[locale],
    common = copy[locale]
  return (
    <header className="ac-top">
      <div>
        <a className="ac-logo" href={LOCALE_PATHS[locale]} aria-label={"PIGER · " + t.home}>
          <img src="/assets/piger-wordmark.svg" width={1114} height={221} alt="PIGER" />
        </a>
        {admin && (
          <a className="ac-admin" href="/admin" title={t.admin} aria-label={t.admin}>
            <ShieldCheck />
            <span>{t.admin}</span>
          </a>
        )}
        <LanguagePicker locale={locale} label={common.language} close={common.close} />
        {page === "dashboard" ? (
          <form action={logoutAction}>
            <button className="ac-home" title={common.logout} aria-label={common.logout}>
              <span>{common.logout}</span>
              <LogOut />
            </button>
          </form>
        ) : (
          <a className="ac-home" href={LOCALE_PATHS[locale]} aria-label={t.home} title={t.home}>
            <span>{t.home}</span>
            <ArrowUpRight />
          </a>
        )}
      </div>
    </header>
  )
}

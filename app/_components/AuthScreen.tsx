import type { Metadata } from "next"
import { accountLocale, accountReturnPath, authPath } from "@/lib/account-routes"
import { copy } from "./landing-copy"
import BrandArrow from "./BrandArrow"
import AccountHeader from "./account/AccountHeader"
import AuthForm from "./account/AuthForm"
import { authCopy } from "./account/auth-copy"
import "./account/auth.css"

type Mode = "login" | "signup"
export type AuthParams = { searchParams: Promise<{ error?: string; signedOut?: string; next?: string }> }

export async function authMetadata(mode: Mode): Promise<Metadata> {
  const t = authCopy[await accountLocale()]
  return { title: t[mode] + " | PIGER", description: mode === "login" ? t.loginInfo : t.signupInfo }
}

function Poster({ signup, caption }: { signup: boolean; caption: string }) {
  return (
    <aside className="ac-art" aria-hidden="true">
      <div className="ac-poster">
        <div className="ac-line1">{signup ? "SIGN" : "LOG"}</div>
        <img className="ac-bloom" alt="" src={"/assets/piger/" + (signup ? "spring" : "bloom") + ".webp"} />
        <div className="ac-line2">
          <BrandArrow />
          {signup ? "UP" : "IN"}
        </div>
        <div className="ac-selection">
          <img src={"/assets/piger/" + (signup ? "flux" : "loop") + ".webp"} alt="" fetchPriority="high" />
          <i />
          <i />
          <i />
          <i />
          <span>
            <svg viewBox="0 0 32 38">
              <path
                d="M2 2L29 24L15 24L7 35Z"
                fill="#1275ff"
                stroke="white"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
            PIGER
          </span>
        </div>
        <p>
          {caption.split("|").map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
      </div>
    </aside>
  )
}

export async function AuthScreen({ mode, searchParams }: AuthParams & { mode: Mode }) {
  const [params, locale] = await Promise.all([searchParams, accountLocale()])
  const t = authCopy[locale]
  const signup = mode === "signup"
  const next = accountReturnPath(params.next)
  const notice = params.signedOut
    ? t.signedOut
    : params.error === "google-unconfigured"
      ? t.googleUnavailable
      : params.error === "google-auth"
        ? t.googleFailed
        : params.error === "google-account-conflict"
          ? t.googleConflict
          : undefined
  const query = new URLSearchParams({ mode })
  if (next) query.set("next", next)
  return (
    <main className={"piger-account ac-auth ac-" + mode}>
      <AccountHeader locale={locale} page={mode} />
      <div className="ac-split">
        <Poster signup={signup} caption={copy[locale].hero} />
        <section className="ac-entry">
          <AuthForm
            t={t}
            mode={mode}
            notice={notice}
            next={next}
            googleHref={"/auth/google?" + query.toString()}
            alternate={authPath(signup ? "login" : "signup", next)}
          />
        </section>
      </div>
    </main>
  )
}

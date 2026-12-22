"use client"
import { useActionState, useRef, useState, useEffect } from "react"
import { ArrowRight, Eye, EyeOff, LoaderCircle, CircleAlert } from "lucide-react"
import { loginAction, signupAction, type AuthFormState } from "../../auth/actions"
import type { AuthCopy } from "./auth-copy"

function GoogleIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06L5.84 9.9C6.71 7.3 9.14 5.38 12 5.38Z"
      />
    </svg>
  )
}

const initial: AuthFormState = {}
type Props = {
  t: AuthCopy
  mode: "login" | "signup"
  next: string
  alternate: string
  googleHref: string
  notice?: string
}

export default function AuthForm({ mode, t, next, alternate, googleHref, notice }: Props) {
  const signup = mode === "signup"
  const [state, action, pending] = useActionState(signup ? signupAction : loginAction, initial)
  const [reveal, setReveal] = useState(false)
  const [email, setEmail] = useState("")
  const [name, setName] = useState("")
  const [remember, setRemember] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const message = state.issue ? t[state.issue] : notice
  useEffect(() => {
    if (state === initial) return
    setReveal(false)
    const target =
      form.current?.querySelector<HTMLInputElement>('input[aria-invalid="true"]') ||
      form.current?.querySelector<HTMLInputElement>(
        state.issue === "emailTaken" ? 'input[name="email"]' : 'input[name="password"]',
      )
    target?.focus()
  }, [state])
  function input(key: "name" | "email" | "password") {
    const password = key === "password"
    const hasError = state.fields?.includes(key) && !state.issue
    const error =
      key === "name"
        ? t.invalidName
        : key === "email"
          ? t.invalidEmail
          : signup
            ? t.invalidPassword
            : t.missingPassword
    return (
      <div className="ac-field">
        <label htmlFor={key}>{t[key]}</label>
        <div>
          <input
            name={key}
            id={key}
            type={password ? (reveal ? "text" : "password") : key === "name" ? "text" : "email"}
            autoComplete={password ? (signup ? "new-password" : "current-password") : key}
            autoCapitalize={key === "name" ? "words" : "none"}
            spellCheck={false}
            required
            minLength={password && signup ? 8 : key === "name" ? 2 : undefined}
            aria-invalid={hasError || undefined}
            aria-describedby={hasError ? key + "-error" : undefined}
            placeholder={
              password ? (signup ? t.newPass : t.passPrompt) : key === "email" ? "name@example.com" : t.namePrompt
            }
            {...(password
              ? {}
              : key === "email"
                ? { value: email, onChange: (e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value) }
                : { value: name, onChange: (e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value) })}
          />
          {password && (
            <button
              className="ac-reveal"
              type="button"
              onClick={() => setReveal((v) => !v)}
              aria-label={reveal ? t.hide : t.show}
              title={reveal ? t.hide : t.show}
            >
              {reveal ? <EyeOff /> : <Eye />}
            </button>
          )}
        </div>
        {hasError && (
          <span id={key + "-error"} role="alert">
            {error}
          </span>
        )}
      </div>
    )
  }
  return (
    <div className="ac-form">
      <h1>{t[mode]}</h1>
      {message && (
        <p role={message === t.signedOut ? "status" : "alert"} className="ac-notice">
          <CircleAlert />
          {message}
        </p>
      )}
      <a href={googleHref} className="ac-google">
        <GoogleIcon />
        {t.google}
      </a>
      <div className="ac-or">{t.or}</div>
      <form action={action} noValidate ref={form}>
        {next && <input type="hidden" name="next" value={next} />}
        {signup && input("name")}
        {input("email")}
        {input("password")}
        {signup ? (
          <p className="ac-free">{t.free}</p>
        ) : (
          <label className="ac-remember">
            <input
              type="checkbox"
              name="remember"
              value="yes"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            {t.remember}
          </label>
        )}
        <button className="ac-primary" disabled={pending} aria-busy={pending}>
          {pending ? t.pending : t[mode]}
          {pending ? <LoaderCircle className="animate-spin" /> : <ArrowRight />}
        </button>
      </form>
      <p className="ac-other">
        {signup ? t.hasAccount : t.needAccount} <a href={alternate}>{signup ? t.login : t.signup}</a>
      </p>
    </div>
  )
}

import { cookies, headers } from "next/headers"
import { isLocaleCode, type LocaleCode } from "./seo"

export async function accountLocale(): Promise<LocaleCode> {
  const header = (await headers()).get("x-pigma-locale")
  if (isLocaleCode(header)) return header
  const saved = (await cookies()).get("pigma-locale")?.value
  return isLocaleCode(saved) ? saved : "ko"
}

// Retain the original plugin or dashboard destination across sign-in methods.
export function accountReturnPath(value: unknown) {
  const next = typeof value === "string" ? value.trim() : ""
  if (
    !next.startsWith("/") ||
    next.startsWith("//") ||
    next.includes("\\") ||
    next.includes("://") ||
    /[\x00-\x1f\x7f]/.test(next)
  )
    return ""
  return next
}

export function authPath(mode: "login" | "signup", next: string, error?: string) {
  const query = new URLSearchParams()
  if (next) query.set("next", next)
  if (error) query.set("error", error)
  return "/" + mode + (query.size ? "?" + query.toString() : "")
}

import type { LocaleCode } from "./locales"

export const POLICY_SLUGS = ["terms", "privacy", "refund-policy"] as const
export type PolicySlug = (typeof POLICY_SLUGS)[number]

export function policyPath(locale: LocaleCode, slug: PolicySlug) {
  // All six links are explicit, including Korean, regardless of saved preferences.
  return "/" + locale + "/" + slug
}

export function matchPolicyPath(pathname: string) {
  const parts = /^\/(?:([a-z]{2}(?:[-_][a-z0-9]{2,8}){0,2})\/)?([^/]+)$/i.exec(pathname)
  if (!parts) return null
  const slug = POLICY_SLUGS.find((name) => name === parts[2])
  return slug ? { prefix: parts[1], slug } : null
}

import type { LocaleCode } from "@/lib/locales"
import type { PolicySlug } from "@/lib/policy-paths"
import ko from "./ko.json"
import en from "./en.json"
import ja from "./ja.json"
import es from "./es.json"
import ptBR from "./pt-br.json"
import zhCN from "./zh-cn.json"

// This is the policy revision date. Adding a translation does not change the terms.
export const policyDate = "2026-05-26"
export const supportEmail = "min.ai.labs@gmail.com"

type PolicyDocument = {
  title: string
  intro: string
  sections: { heading: string; paras: string[]; bullets?: string[] }[]
}

// Imported by the server renderer only. There is deliberately no language fallback.
export const policies: Record<LocaleCode, Record<PolicySlug, PolicyDocument>> = {
  ko,
  en,
  ja,
  es,
  "pt-br": ptBR,
  "zh-cn": zhCN,
}

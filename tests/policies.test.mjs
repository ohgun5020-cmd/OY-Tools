import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { LOCALES } from "../lib/locales.ts"
import { matchPolicyPath, policyPath, POLICY_SLUGS } from "../lib/policy-paths.ts"
import { copy } from "../app/_components/landing-copy.ts"
import { policyLabels, independence } from "../app/_components/policies/labels.ts"

const documents = Object.fromEntries(LOCALES.map((locale) => {
  const file = new URL("../app/_components/policies/" + locale + ".json", import.meta.url)
  return [locale, JSON.parse(readFileSync(file, "utf8"))]
}))
const original = documents.en
const sectionCounts = { terms: 8, privacy: 9, "refund-policy": 6 }
const clear = { ko: "비우기", en: "Clear", ja: "クリア", es: "Vaciar", "pt-br": "Limpar", "zh-cn": "清空" }

test("all policy links round-trip, preserving the document for every supported language", () => {
  const links = new Set()
  for (const slug of POLICY_SLUGS) {
    assert.deepEqual(matchPolicyPath("/" + slug), { prefix: undefined, slug })
    for (const locale of LOCALES) {
      const path = policyPath(locale, slug)
      links.add(path)
      assert.deepEqual(matchPolicyPath(path), { prefix: locale, slug })
    }
  }
  assert.equal(links.size, POLICY_SLUGS.length * LOCALES.length)
  for (const path of ["/", "/zh-cn", "/privacy/other", "/makeit/en/terms", "/pricing", "/api/test", "/en/terms/out", "//terms"]) {
    assert.equal(matchPolicyPath(path), null, path)
  }
})

test("all localized policies retain every section, paragraph, list and support address", () => {
  for (const [code, docs] of Object.entries(documents)) {
    assert.deepEqual(Object.keys(docs), POLICY_SLUGS)
    assert.deepEqual(Object.keys(policyLabels[code]), Object.keys(policyLabels.en))
    assert.ok(independence[code].includes("PIGER"))
    for (const slug of POLICY_SLUGS) {
      const label = code + "/" + slug
      assert.doesNotMatch(copy[code][slug === "refund-policy" ? "refund" : slug], /（英文）/)
      const doc = docs[slug]
      assert.equal(doc.sections.length, sectionCounts[slug], label)
      const text = [doc.title, doc.intro]
      for (const [i, section] of doc.sections.entries()) {
        const ref = original[slug].sections[i]
        assert.equal(section.paras.length, ref.paras.length, label)
        assert.equal(section.bullets?.length, ref.bullets?.length, label)
        text.push(section.heading, ...section.paras, ...(section.bullets || []))
        if (code !== "en") {
          for (const item of [...section.paras, ...(section.bullets || [])]) {
            assert.ok(![...ref.paras, ...(ref.bullets || [])].includes(item), label + " untranslated body")
          }
        }
      }
      const plain = text.join("\n")
      assert.ok(text.every((t) => typeof t === "string" && t.trim().length > 0 && t === t.trim()), label)
      assert.doesNotMatch(plain, /\uFFFD|\{email\}|\.\.\.|TODO|undefined/)
      assert.equal(plain.split("min.ai.labs@gmail.com").length - 1, slug === "terms" ? 1 : 2, label)
      if (code !== "en") {
        assert.notEqual(doc.title, original[slug].title)
        assert.notEqual(doc.intro, original[slug].intro)
      }
    }
  }
})

test("payment, connection lifetime, pin controls and refund windows stay in sync", () => {
  for (const [code, docs] of Object.entries(documents)) {
    const billing = docs.terms.sections[2].paras.join(" ")
    assert.match(billing, /USD/)
    assert.match(billing, /Paddle/)
    const [, connection, comments] = docs.privacy.sections[0].paras
    assert.match(connection, /OAuth/)
    assert.match(connection, /(?:4|four)\s*(?:분|分|minutes|minutos)/)
    assert.match(comments, /(?:1|one)\s*(?:시간|時間|小时|hour|hora)/)
    assert.ok(comments.includes(clear[code]), code)
    const cases = docs["refund-policy"].sections[1].bullets
    assert.equal(cases.length, 4)
    assert.match(cases[2], /14\s*(?:일|日|天|days|días|dias)/)
    assert.match(cases[3], /7\s*(?:일|日|天|days|días|dias)/)
    assert.equal(docs["refund-policy"].sections[2].bullets.length, 4)
  }
})

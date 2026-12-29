import { test } from "node:test"
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { LOCALES, LOCALE_PATHS, isLocaleCode } from "../lib/locales.ts"
import { copy, languages } from "../app/_components/landing-copy.ts"
import { authCopy } from "../app/_components/account/auth-copy.ts"
import { dashboardCopy } from "../app/dashboard/dashboard-copy.ts"
import { previewCopy } from "../app/_components/plugin-preview-copy.ts"
import { guides } from "../app/_components/format-copy.ts"
import { fileGuide, posterCopy } from "../app/_components/handoff-copy.ts"

const url = (path) => new URL("../" + path, import.meta.url)
const catalog = JSON.parse(readFileSync(url("app/_components/feature-catalog.json"), "utf8"))

test("the menu, site routes and localized PIGER content stay in sync", () => {
  const all = { languages, copy, authCopy, dashboardCopy, previewCopy, guides, fileGuide, catalog }
  const keys = Object.keys(languages)
  assert.deepEqual(keys, LOCALES)
  assert.ok(keys.includes("zh-cn"))
  for (const [name, section] of Object.entries(all)) {
    assert.deepEqual(Object.keys(section).sort(), [...keys].sort(), name)
  }
  for (const code of keys) {
    assert.ok(isLocaleCode(code))
    const dir = "app" + (LOCALE_PATHS[code] === "/" ? "" : LOCALE_PATHS[code])
    for (const file of ["page.tsx", "layout.tsx"]) assert.ok(existsSync(url(dir + "/" + file)), dir + "/" + file)
    assert.equal(copy[code].name, languages[code])
    for (const group of [copy, authCopy, dashboardCopy, previewCopy, guides, fileGuide]) {
      assert.deepEqual(Object.keys(group[code]).sort(), Object.keys(group.ko).sort(), code)
    }
    assert.ok(existsSync(url("public" + posterCopy(code).sample)))
  }
  for (const value of ["toString", "constructor", "__proto__", null, undefined]) assert.equal(isLocaleCode(value), false)
})

test("Simplified Chinese uses its own poster, tool descriptions and video captions", () => {
  const lang = "zh-cn"
  const poster = posterCopy(lang)
  assert.equal(languages[lang], "简体中文")
  assert.equal(poster.sample, "/assets/piger/loop-01-zh-cn.psd")
  assert.equal(poster.normal, "正常")
  assert.equal(poster.layers, "图层")
  const inChinese = (text) => assert.match(text, /\p{Script=Han}/u)
  for (const { actions } of catalog[lang].tools) {
    for (const { title, description } of actions) {
      inChinese(title)
      inChinese(description)
    }
  }
  const subtitles = readFileSync(url("public/assets/piger/demo/zh-cn.vtt"), "utf8").trim().split(/\r?\n\r?\n/)
  for (const cue of subtitles.slice(1)) inChinese(cue)
  for (const label of [poster.festival, poster.location, poster.dates]) inChinese(label)
})

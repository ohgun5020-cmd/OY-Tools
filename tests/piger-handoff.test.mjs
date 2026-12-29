import { languages } from "../app/_components/landing-copy.ts"
import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

const read = (path) => readFileSync(new URL("../" + path, import.meta.url))
const catalog = JSON.parse(read("app/_components/feature-catalog.json"))

// Confirm that the sample is layered and still matches what the download offers.
// Only walk the length-delimited layer records, never search compressed image data.
function verifySample(filename, dateLayer) {
  const file = read("public/assets/piger/" + filename)
  assert.equal(file.toString("ascii", 0, 4), "8BPS")
  assert.equal(file.readUInt16BE(4), 1)
  assert.equal(file.readUInt32BE(14), 1350)
  assert.equal(file.readUInt32BE(18), 1080)
  assert.equal(Math.round(file.length / 100000) / 10, 2.7)
  let pos = 26
  // Skip color mode data and image resources.
  for (let i = 0; i < 2; i++) pos += 4 + file.readUInt32BE(pos)
  const end = pos + 4 + file.readUInt32BE(pos)
  assert.ok(end <= file.length)
  pos += 8
  const layers = Math.abs(file.readInt16BE(pos))
  pos += 2
  const editable = []
  for (let i = 0; i < layers; i++) {
    const channels = file.readUInt16BE(pos + 16)
    pos += 18 + 6 * channels
    assert.equal(file.toString("ascii", pos, pos + 4), "8BIM")
    pos += 12
    const next = pos + 4 + file.readUInt32BE(pos)
    pos += 4
    // Layer mask, blending ranges and the padded Pascal layer name.
    for (let j = 0; j < 2; j++) pos += 4 + file.readUInt32BE(pos)
    let name = file.toString("ascii", pos + 1, pos + 1 + file[pos])
    pos += Math.ceil((1 + file[pos]) / 4) * 4
    let textLayer = false
    while (pos + 12 <= next) {
      const key = file.toString("ascii", pos + 4, pos + 8)
      const size = file.readUInt32BE(pos + 8)
      if (key === "TySh" && size > 0) textLayer = true
      // Photoshop stores non-ASCII layer names in a separate Unicode record.
      if (key === "luni" && size >= 4) {
        const units = file.readUInt32BE(pos + 12)
        assert.ok(4 + units * 2 <= size)
        name = new TextDecoder("utf-16be").decode(file.subarray(pos + 16, pos + 16 + units * 2))
      }
      pos += 12 + size + (size % 2)
    }
    if (textLayer) editable.push(name)
    assert.ok(next <= end)
    pos = next
  }
  assert.equal(editable.length, 6)
  assert.ok(editable.includes("Loop") && editable.includes(dateLayer), editable.join(", "))
  return editable
}

test("Loop_01 is a 1080 × 1350 PSD with six editable type layers", () => {
  verifySample("Loop_01.psd", "Date")
})

test("the Brazilian sample preserves all editable labels, including location and date", () => {
  const editable = verifySample("loop-01-pt-br.psd", "Data")
  for (const label of ["Evento", "Cidade", "Marca"]) assert.ok(editable.includes(label))
})

test("the Simplified Chinese PSD has editable titles, location and date", () => {
  const editable = verifySample("loop-01-zh-cn.psd", "日期")
  for (const label of ["活动", "城市", "标记", "期号"]) assert.ok(editable.includes(label))
})

test("each language offers the same public examples and plans", () => {
  const groups = ["layers", "align", "share", "audit", "text", "image", "retouch", "video"]
  const order = catalog.ko.tools.flatMap(({ actions }) => actions.map(({ id }) => id))
  assert.equal(new Set(order).size, 33)
  for (const locale of Object.keys(languages)) {
    const { tools, plans } = catalog[locale]
    assert.deepEqual(
      tools.map(({ group }) => group),
      groups,
      locale,
    )
    const actions = tools.flatMap(({ actions }) => actions)
    assert.deepEqual(
      actions.map(({ id }) => id),
      order,
      locale,
    )
    assert.ok(
      actions.every((item) => item.title.trim() && item.description.trim()),
      locale,
    )
    assert.deepEqual(
      plans.map(({ name }) => name),
      ["Free", "Basic", "Pro"],
    )
    assert.doesNotMatch(
      JSON.stringify({ tools, plans }),
      /aiImageExtend|aiImageGptRerender|aiCopyPrototypeLink|이미지 영역 확장|프로토타입 링크|AI 영상 생성|QR 코드|Image extension/i,
    )
  }
})

test("localized layer demos keep the frame totals and button examples consistent", () => {
  const numberIn = (label) => Number(label.replace(/\D/g, ""))
  for (const [locale, { artwork }] of Object.entries(catalog)) {
    for (const id of ["unlock", "detach", "autolayout", "hidden"]) {
      const { command, result } = artwork[id]
      assert.ok(command.trim() && result.trim(), locale + " " + id)
      assert.equal(numberIn(result), id === "hidden" ? 2 : 3, locale + " " + id)
    }
    assert.ok(numberIn(artwork.originalHeight) >= 10000, locale)
    assert.equal(numberIn(artwork.originalHeight), 3 * numberIn(artwork.partHeight), locale)
    const { smallButton, largeButton } = artwork
    assert.ok(largeButton.label.length > smallButton.label.length, locale)
    assert.ok(largeButton.width > smallButton.width && largeButton.height > smallButton.height, locale)
  }
})

test("localized artwork includes usable copy and geometry for each text example", () => {
  const language = { ko: "KO", en: "EN", ja: "JA", es: "ES", "pt-br": "PT-BR", "zh-cn": "ZH" }
  for (const [locale, { artwork: { demo } }] of Object.entries(catalog)) {
    assert.deepEqual(Object.keys(demo).sort(), Object.keys(catalog.ko.artwork.demo).sort(), locale)
    for (const [key, value] of Object.entries(demo)) {
      if (key !== "bounds") assert.ok(value.trim(), locale + " " + key)
    }
    assert.equal(demo.target, language[locale])
    assert.notEqual(demo.source, demo.target)
    assert.notEqual(demo.sourceTitle, demo.show)
    assert.notEqual(demo.sourceButton, demo.book)
    assert.notEqual(demo.typo, demo.correct)
    assert.equal(demo.decimal, ["es", "pt-br"].includes(locale) ? "," : ".")
    for (const [key, limit] of Object.entries({ discount: 200, show: 148, day: 118, book: 106 })) {
      assert.ok(demo.bounds[key] > 0 && demo.bounds[key] <= limit, locale + " " + key)
    }
  }
})

test("all gallery scenes render, including localized outcomes for reduced motion", async (t) => {
  const { registerHooks } = await import("node:module")
  const { createElement } = await import("react")
  const { renderToStaticMarkup } = await import("react-dom/server")
  const { transpileModule, JsxEmit, ModuleKind, ScriptTarget } = await import("typescript")
  const components = new URL("../app/_components/", import.meta.url).href
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (context.parentURL?.startsWith(components) && specifier.startsWith("./") && !specifier.includes(".", 1)) {
        return next(specifier + ".tsx", context)
      }
      return next(specifier, context)
    },
    load(url, context, next) {
      if (!url.startsWith(components) || !url.endsWith(".tsx")) return next(url, context)
      const { outputText } = transpileModule(readFileSync(new URL(url), "utf8"), {
        compilerOptions: { jsx: JsxEmit.ReactJSX, module: ModuleKind.ESNext, target: ScriptTarget.ES2020 },
        fileName: url,
      })
      return { format: "module", shortCircuit: true, source: outputText }
    },
  })
  t.after(() => hooks.deregister())
  const { default: Artwork } = await import("../app/_components/ActionArtwork.tsx")
  for (const [locale, { artwork: labels, tools }] of Object.entries(catalog)) {
    const d = labels.demo
    const expected = {
      rename: [d.final + "-01", labels.draft + "-03"],
      pin: [d.quick, d.pinTool],
      comments: [d.copy, d.paste],
      proof: [d.typo, d.correct],
      fix: [d.correct, d.corrected],
      clear: [d.correct, d.cleared],
      translate: [d.target, d.show, d.book],
      save: ["ZIP", "3 → 2"],
      ocr: [d.correct],
      sharpen: [d.detail, d.strength],
      tone: [d.brightness],
      reference: ["Dribbble", "Behance", "Pinterest"],
      gif: ["loop.gif"],
      apng: ["loop-apng.png"],
    }
    for (const { id: action } of tools.flatMap(({ actions }) => actions)) {
      const render = (p) => renderToStaticMarkup(createElement(Artwork, { action, p, labels }))
      const result = render(0.93)
      const name = locale + " " + action
      assert.match(result, /<rect\b/, name)
      assert.doesNotMatch(result, /NaN|undefined|Infinity/, name)
      assert.notEqual(render(0), result, name)
      for (const label of expected[action] ?? []) assert.ok(result.includes(label), name + " " + label)
      if (action === "translate") assert.ok(render(0).includes(d.sourceTitle), name)
    }
  }
})

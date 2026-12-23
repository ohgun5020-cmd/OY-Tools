import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

const read = (path) => readFileSync(new URL("../" + path, import.meta.url))
const catalog = JSON.parse(read("app/_components/feature-catalog.json"))

// Confirm that the sample is layered and still matches what the download offers.
// Only walk the length-delimited layer records, never search compressed image data.
test("Loop_01 is a 1080 × 1350 PSD with six editable type layers", () => {
  const file = read("public/assets/piger/Loop_01.psd")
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
    const name = file.toString("ascii", pos + 1, pos + 1 + file[pos])
    pos += Math.ceil((1 + file[pos]) / 4) * 4
    while (pos + 12 <= next) {
      const key = file.toString("ascii", pos + 4, pos + 8)
      const size = file.readUInt32BE(pos + 8)
      if (key === "TySh" && size > 0) editable.push(name)
      pos += 12 + size + (size % 2)
    }
    assert.ok(next <= end)
    pos = next
  }
  assert.equal(editable.length, 6)
  assert.ok(editable.includes("Loop") && editable.includes("Date"), editable.join(", "))
})

test("each language offers the same public examples and plans", () => {
  const groups = ["layers", "align", "share", "audit", "text", "image", "retouch", "video"]
  const order = catalog.ko.tools.flatMap(({ actions }) => actions.map(({ id }) => id))
  assert.equal(new Set(order).size, 33)
  for (const locale of ["ko", "en", "ja", "es", "pt-br"]) {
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

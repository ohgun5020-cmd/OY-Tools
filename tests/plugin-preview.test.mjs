import { languages } from "../app/_components/landing-copy.ts"
import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

// No browser or native decoder needed. The dimensions of the customer panel
// are part of the contract with the clickable areas in the homepage example.
function panel(name) {
  const file = readFileSync(new URL("../public/assets/piger/panel/" + name + ".webp", import.meta.url))
  assert.equal(file.toString("ascii", 8, 12), "WEBP")
  assert.equal(file.readUInt32LE(4) + 8, file.length)
  const chunks = []
  for (let i = 12; i < file.length; ) {
    const length = file.readUInt32LE(i + 4)
    chunks.push({ type: file.toString("ascii", i, i + 4), data: file.subarray(i + 8, i + 8 + length) })
    i += 8 + length + (length & 1)
  }
  const { type, data } = chunks[0]
  if (type === "VP8L") {
    assert.equal(data[0], 0x2f)
    const size = data.readUInt32LE(1)
    return { width: (size & 0x3fff) + 1, height: ((size >>> 14) & 0x3fff) + 1, frames: [] }
  }
  assert.equal(type, "VP8X")
  return {
    width: data.readUIntLE(4, 3) + 1, height: data.readUIntLE(7, 3) + 1,
    frames: chunks.filter(f => f.type === "ANMF").map(f => f.data.readUIntLE(12, 3)),
  }
}

const heights = { home: 212, standard: 212, layers: 430, edit: 395, all: 560, hover: 560 }
for (const lang of Object.keys(languages)) {
  test(lang + " has full-size light and dark customer views, both quotas and four hover poses", () => {
    for (const theme of ["light", "dark"]) {
      const base = lang + "-" + theme + "-"
      for (const [name, height] of Object.entries(heights)) {
        assert.deepEqual(panel(base + name), { width: 810, height: height * 3, frames: [] })
      }
      assert.deepEqual(panel(base + "hover-play"), { width: 810, height: 1680, frames: [240, 420, 420, 790] })
    }
  })
}

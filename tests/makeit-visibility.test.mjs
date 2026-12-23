import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import config from "../next.config.mjs"

const read = (file) => readFileSync(new URL("../" + file, import.meta.url), "utf8")

test("the product footer, robots file and sitemap do not advertise the portfolio", () => {
  for (const name of ["app/_components/SiteFrame.tsx", "app/robots.ts", "app/sitemap.ts"]) {
    assert.doesNotMatch(read(name), /\/makeit\b|Make It Company|메이크잇컴퍼니/i, name)
  }
  // The crawler needs access to read noindex on previously published URLs.
  assert.match(read("app/robots.ts"), /allow:\s*\[\s*"\/"/)
})

test("Make It links still resolve to each original page with noindex and existing media paths", async () => {
  const rules = await config.headers()
  const rewrites = await config.rewrites()
  for (const [path, file] of [["/makeit", "index.html"], ["/makeit/en", "en.html"], ["/makeit/es-419", "es-419.html"]]) {
    const destination = "/assets/makeit/" + file
    assert.ok(rewrites.some(r => r.source === path && r.destination === destination))
    const html = read("public" + destination)
    assert.match(html, /<meta name="robots" content="noindex, nofollow, noimageindex">/)
    assert.match(html, /\/assets\/makeit\/site\.js/)
    assert.match(html, /\/assets\/makeit\/site\.css/)
  }
  const noindex = rules.filter(r => r.headers.some(h => h.key === "X-Robots-Tag" && h.value.includes("noindex")))
  assert.ok(noindex.some(r => r.source === "/makeit/:path*"))
  assert.ok(noindex.some(r => r.source === "/assets/makeit/:path*"))
  assert.ok(noindex.every(r => r.source.startsWith("/makeit/") || r.source.startsWith("/assets/")))
})

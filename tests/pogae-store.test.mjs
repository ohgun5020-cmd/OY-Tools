import { test } from "node:test"
import assert from "node:assert/strict"
import { listingState, makeStoreReader } from "../lib/pogae-store.ts"

const id = "jpcjecndbkoginanifidancoejcgkkan"
const detail = "https://chromewebstore.google.com/detail/"
const listing = detail + "web-to-figma-pogae/" + id
const html = `<meta property="og:title" content="Web to Figma : Pogae - Chrome Web Store">
  <meta content="${listing}?hl=en" property="og:url">
  <button><span>Add to Chrome</span></button>`

test("a generic 200, placeholder or unrelated store listing never enables installation", () => {
  assert.equal(listingState(detail + "empty-title/" + id + "?hl=en", "<title>Chrome Web Store</title>"), "pending")
  assert.equal(listingState(detail + id, "<html>Try again later</html>"), "unknown")
  assert.equal(listingState(listing.replace(id, "a".repeat(32)), html), "unknown")
  assert.equal(listingState(listing, html.replace(id, "b".repeat(32))), "unknown")
  assert.equal(listingState(listing, html.replace("Pogae", "Other")), "unknown")
  assert.equal(listingState(listing, html.replace("chromewebstore.google.com", "example.org")), "unknown")
  assert.equal(listingState(listing, html.replace("Add to Chrome", "Not available")), "pending")
})

test("only the installable Pogae listing opens the public link", () => {
  assert.equal(listingState(listing + "?hl=en", html), "available")
  assert.equal(listingState(detail + id, html), "available")
})

test("concurrent visits share a check, then switch to install after publication", async () => {
  let time = 0, checks = 0
  const read = makeStoreReader(async () => ++checks === 1 ? "pending" : "available", () => time)
  const results = await Promise.all([read(), read(), read()])
  assert.equal(checks, 1)
  for (const value of results) assert.deepEqual(value, { state: "pending", url: null, nextCheckSeconds: 300 })
  time = 299_500
  assert.equal((await read()).nextCheckSeconds, 1)
  time = 300_000
  assert.deepEqual(await read(), { state: "available", url: detail + id, nextCheckSeconds: 300 })
  assert.equal(checks, 2)
})

test("outages retry sooner, keep the last verified state and allow later removal", async () => {
  let time = 0
  const read = makeStoreReader(async () => {
    if (time === 60_000) return "available"
    if (time === 420_000) return "pending"
    throw new Error("Timeout")
  }, () => time)
  assert.deepEqual(await read(), { state: "unknown", url: null, nextCheckSeconds: 60 })
  time = 60_000
  assert.equal((await read()).url, detail + id)
  time = 360_000
  assert.deepEqual(await read(), { state: "available", url: detail + id, nextCheckSeconds: 60 })
  time = 420_000
  assert.equal((await read()).url, null)
})

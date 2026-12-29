import assert from "node:assert/strict"
import { registerHooks } from "node:module"
import { test } from "node:test"

process.env.PIGMA_AUTH_DB = ":memory:"
const resolver = registerHooks({
  resolve(name, ctx, next) {
    if (name === "next/headers" || name === "next/server") return next(name + ".js", ctx)
    if (name.startsWith("@/lib/")) {
      return { shortCircuit: true, url: new URL("../" + name.slice(2) + ".ts", import.meta.url).href }
    }
    if (name.startsWith("./") && ctx.parentURL?.endsWith(".ts")) {
      return { shortCircuit: true, url: new URL(name + ".ts", ctx.parentURL).href }
    }
    return next(name, ctx)
  },
})
const auth = await import("../lib/auth.ts")
const { POST: save, OPTIONS: options } = await import("../app/api/plugin/view/route.ts")
const { GET: session } = await import("../app/api/plugin/session/route.ts")
const { POST: login } = await import("../app/api/plugin/login/route.ts")
const { GET: connect } = await import("../app/api/plugin/connect/status/route.ts")
resolver.deregister()

const base = "https://example.test/api/plugin/"
const password = "fixture-password"
let n = 0
function account(plan = "admin") {
  const email = "view-" + (++n) + "@example.test"
  const id = auth.createEmailUser({ name: "Fixture", email, password, plan: "free" })
  auth.setManualUserPlanByEmail({ email, plan })
  const windows = auth.createPluginAccessToken(id, "Windows").token
  const mac = auth.createPluginAccessToken(id, "Mac").token
  return { id, email, windows, mac }
}

async function read(token) {
  const res = await session(new Request(base + "session", { headers: { Authorization: "Bearer " + token } }))
  assert.equal(res.headers.get("cache-control"), "no-store")
  return (await res.json()).user
}

async function post(token, data, expected = 200) {
  const res = await save(new Request(base + "view", {
    method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: typeof data === "string" ? data : JSON.stringify(data),
  }))
  assert.equal(res.status, expected)
  assert.equal(res.headers.get("cache-control"), "no-store")
  return res.json()
}

test("two devices share one account view, no PSD credits or privileges change", async () => {
  const { windows, mac } = account()
  const other = account()
  const before = await read(mac)
  assert.deepEqual(before.pluginView, { mode: null, revision: 0 })
  assert.notEqual(windows, mac)
  await post(windows, { mode: "customer" })
  const first = await read(mac)
  assert.deepEqual(first.pluginView, { mode: "customer", revision: 1 })
  assert.deepEqual(first.psdUsage, before.psdUsage)
  assert.deepEqual(first.entitlement, before.entitlement)
  assert.equal(first.isAdmin, true)
  await post(mac, { mode: "admin" })
  assert.deepEqual((await read(windows)).pluginView, { mode: "admin", revision: 2 })
  assert.deepEqual((await read(other.mac)).pluginView, before.pluginView)
})

test("an old device import and stale offline retries cannot overwrite an explicit choice", async () => {
  const { mac, windows } = account()
  const first = await post(windows, { mode: "customer", ifRevision: 0 })
  assert.equal(first.saved, true)
  const retry = await post(mac, { mode: "admin", ifRevision: first.view.revision })
  assert.equal(retry.saved, true)
  for (const ifRevision of [0, 1, 50]) {
    const late = await post(windows, { mode: "customer", ifRevision })
    assert.equal(late.saved, false)
    assert.deepEqual(late.view, retry.view)
  }
  assert.deepEqual((await read(windows)).pluginView, { mode: "admin", revision: 2 })
})

test("session, email login and web login agree without exposing internal IDs", async () => {
  const { id, windows, email } = account()
  await post(windows, { mode: "customer" })
  const signedIn = await (await login(new Request(base + "login", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }),
  }))).json()
  const requestId = "local-login-request", secret = "local-fixture-secret"
  auth.completePluginConnectionRequest({ userId: id, requestId, secret })
  const connected = await (await connect(new Request(base + "connect/status?" + new URLSearchParams({ requestId, secret })))).json()
  for (const user of [signedIn.user, connected.user, await read(windows)]) {
    assert.deepEqual(user.pluginView, { mode: "customer", revision: 1 })
    assert.ok(!("id" in user))
  }
})

test("the bearer account and its current permissions determine whose layout may change", async () => {
  const { windows, mac, email } = account()
  assert.equal(options().status, 204)
  assert.match(options().headers.get("Access-Control-Allow-Headers"), /Authorization/)
  await post("", { mode: "customer" }, 401)
  await post("fixture-unknown", { mode: "customer" }, 401)
  for (const payload of ["bad json", null, {}, { mode: "other" }, { mode: false }, { mode: "customer", userId: "someone" },
    ...[null, false, -1, 1.5, "1"].map(ifRevision => ({ mode: "customer", ifRevision }))]) {
    await post(windows, payload, 400)
  }
  assert.deepEqual((await read(mac)).pluginView, { mode: null, revision: 0 })
  await post(mac, { mode: "customer" })
  auth.setManualUserPlanByEmail({ email, plan: "basic" })
  await post(windows, { mode: "admin" }, 403)
  assert.ok(!("pluginView" in await read(mac)))
  const regular = account("pro")
  await post(regular.mac, { mode: "customer" }, 403)
  assert.ok(!("pluginView" in await read(regular.windows)))
})

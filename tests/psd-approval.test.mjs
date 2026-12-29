import assert from "node:assert/strict"
import { registerHooks } from "node:module"
import { DatabaseSync } from "node:sqlite"
import { test } from "node:test"

// Only the fixture database is used. The handlers, auth, billing-period math
// and SQLite transaction code are the same modules used in production.
process.env.PIGMA_AUTH_DB = ":memory:"
process.env.FREE_ACCOUNT_BETA_PERIOD_ACTIVE = process.env.PSD_TEST_BETA === "off" ? "false" : "true"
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
const { POST: approve, OPTIONS: options } = await import("../app/api/plugin/psd-usage/consume/route.ts")
const { POST: complete } = await import("../app/api/plugin/psd-usage/complete/route.ts")
const { POST: release } = await import("../app/api/plugin/psd-usage/release/route.ts")
const { GET: session } = await import("../app/api/plugin/session/route.ts")
resolver.deregister()

let fixture = 0
function account(plan) {
  const email = "export-" + (++fixture) + "@example.test"
  const id = auth.createEmailUser({ name: "Test", email, password: "test-only-password", plan: "free" })
  const user = auth.setManualUserPlanByEmail({ email, plan })
  const { token } = auth.createPluginAccessToken(id)
  return { email, user, token }
}

async function post(handler, token, key, extra = {}) {
  const result = await handler(new Request("https://example.test/api/plugin/psd-usage", {
    method: "POST",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify({ idempotencyKey: key, amount: 1, deferUnlimited: true, ...extra }),
  }))
  return { status: result.status, ...await result.json() }
}

test("approval is read-only even with no prior activity, completion records one successful ZIP", async t => {
  let database
  const exec = DatabaseSync.prototype.exec
  const handle = t.mock.method(DatabaseSync.prototype, "exec", function (sql) {
    database = this
    return exec.call(this, sql)
  })
  const { user, token } = account("admin")
  handle.mock.restore()
  database.exec("PRAGMA query_only=ON")
  try {
    for (let n = 0; n < 10; ++n) {
      const start = await post(approve, token, "psd:" + n, { amount: 3 })
      assert.equal(start.status, 200)
      assert.equal(start.recordOnSuccess, true)
      assert.equal(start.usage.used, 0)
    }
  } finally {
    database.exec("PRAGMA query_only=OFF")
  }
  assert.equal((await post(complete, token, "psd:0", { amount: 3 })).usage.used, 3)
  assert.equal((await post(complete, token, "psd:0", { amount: 3 })).duplicate, true)
  assert.equal(auth.getPsdUsage(user).used, 3)
  assert.ok(database.prepare("SELECT last_used_at FROM plugin_tokens WHERE user_id=?").get(user.id).last_used_at)
  assert.equal(database.prepare("SELECT COUNT(*) AS n FROM plugin_active_hours WHERE user_id=?").get(user.id).n, 1)
  database.prepare("UPDATE plugin_tokens SET revoked_at=? WHERE user_id=?").run(new Date().toISOString(), user.id)
  assert.equal((await post(approve, token, "psd:11")).status, 401)
  assert.equal((await post(complete, token, "psd:1")).status, 401)
})

test("a session reports the real balance, while a concurrent final credit can be spent only once", async () => {
  const { token, user } = account("basic")
  const charge = await post(approve, token, "first", { amount: 49, unlimited: true })
  assert.equal(charge.recordOnSuccess, undefined)
  assert.equal(charge.usage.remaining, 1)
  const login = await (await session(new Request("https://example.test/api/plugin/session", {
    headers: { Authorization: "Bearer " + token },
  }))).json()
  assert.equal(login.user.psdUsage.remaining, 1)
  assert.match(login.links.psdUsageComplete, /\/psd-usage\/complete$/)
  const results = await Promise.all(["window-a", "window-b"].map(key => post(approve, token, key)))
  assert.deepEqual(results.map(x => x.status).sort(), [200, 403])
  const key = results[0].ok ? "window-a" : "window-b"
  assert.equal((await post(approve, token, key)).duplicate, true)
  assert.equal((await post(complete, token, key)).status, 409)
  assert.equal(auth.getPsdUsage(user).remaining, 0)
  assert.equal((await post(release, token, key)).released, true)
  assert.equal((await post(release, token, key)).duplicate, true)
  assert.equal(auth.getPsdUsage(user).remaining, 1)
})

test("a late completion after downgrade cannot use a paid credit", async () => {
  const { token, email } = account("admin")
  assert.equal((await post(approve, token, "psd:change")).recordOnSuccess, true)
  const user = auth.setManualUserPlanByEmail({ email, plan: "basic" })
  assert.equal((await post(complete, token, "psd:change")).status, 409)
  assert.equal(auth.getPsdUsage(user).used, 0)
  assert.equal((await post(approve, token, "psd:paid")).usage.used, 1)
})

test("free sessions follow the server beta flag, old clients and failures stay compatible", async () => {
  const { token, user } = account("free")
  const first = await post(approve, token, "first")
  const beta = process.env.FREE_ACCOUNT_BETA_PERIOD_ACTIVE !== "false"
  assert.equal(!!first.recordOnSuccess, beta)
  assert.equal(first.usage.used, beta ? 0 : 1)
  const legacy = await post(approve, token, "legacy", { deferUnlimited: undefined })
  assert.equal(legacy.recordOnSuccess, undefined)
  assert.equal(legacy.usage.used, beta ? 1 : 2)
  assert.equal((await post(release, token, "legacy")).released, true)
  assert.equal(auth.getPsdUsage(user).used, beta ? 0 : 1)
  assert.equal((await post(complete, token, " ")).status, 400)
  for (const handler of [approve, complete]) {
    assert.equal((await post(handler, "invalid-fixture-token", "psd:invalid")).status, 401)
  }
  const preflight = await options()
  assert.equal(preflight.status, 204)
  assert.equal(preflight.headers.get("access-control-max-age"), "600")
  assert.equal(preflight.headers.get("cache-control"), "no-store")
})

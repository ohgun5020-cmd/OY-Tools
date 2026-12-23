import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { registerHooks } from "node:module"
import { paidPlans, maxDiscountPercent, formatUsd } from "../lib/pricing.ts"
import { copy } from "../app/_components/landing-copy.ts"

test("annual savings use twelve monthly payments with the same total PSD allowance", () => {
  for (const [key, monthly, annual, quota, saved, percent] of [
    ["basic", 200, 1800, 50, 600, 25],
    ["pro", 500, 3600, 300, 2400, 40],
  ]) {
    const plan = paidPlans[key]
    assert.equal(plan.monthlyCents, monthly)
    assert.equal(plan.yearlyCents, annual)
    assert.equal(plan.monthlyEquivalentCents * 12, annual)
    assert.equal(plan.monthlyExports, quota)
    assert.equal(plan.yearlyExports, quota * 12)
    assert.equal(plan.savedCents, saved)
    assert.equal(plan.savedCents + annual, monthly * 12)
    assert.equal(plan.discountPercent, percent)
    assert.equal(plan.discountPercent * monthly * 12, saved * 100)
  }
  assert.equal(maxDiscountPercent, 40)
})

test("the monthly equivalent keeps cents and the locale's decimal separator", () => {
  assert.equal(formatUsd(paidPlans.basic.monthlyEquivalentCents, "ko"), "$1.50")
  assert.equal(formatUsd(paidPlans.pro.monthlyEquivalentCents, "ko"), "$3")
  assert.match(formatUsd(150, "pt-br"), /1,50/)
  assert.match(formatUsd(150, "es"), /1,50/)
})

test("every locale can switch quotas and savings without leaving monthly limits in the comparison", () => {
  const catalog = JSON.parse(readFileSync(new URL("../app/_components/feature-catalog.json", import.meta.url)))
  for (const [locale, language] of Object.entries(copy)) {
    const { plans } = language
    assert.deepEqual(catalog[locale].plans.map((plan) => plan.name), ["Free", paidPlans.basic.name, paidPlans.pro.name])
    for (const { features } of catalog[locale].plans) {
      assert.ok(features.every((feature) => !/\b(?:50|300|600|3,?600)\b/.test(feature)))
    }
    assert.match(plans.title.split("|")[1], /\{n\}/)
    assert.match(plans.perMonth, /\{n\}/)
    assert.match(plans.perYear, /\{n\}/)
    assert.notEqual(plans.perMonth, plans.perYear)
    assert.match(plans.discount, /\{n\}/)
    assert.match(plans.total, /\{price\}/)
    assert.match(plans.total, /\{save\}/)
    assert.match(plans.trial, /7/)
    assert.match(plans.scope, /PIGER/)
    assert.ok(plans.unavailable && plans.unavailableNote)
  }
})

test("only distinct configured Paddle prices can open a yearly checkout", async (t) => {
  // Resolve the app's two extensionless imports when running TypeScript directly in Node.
  const appUrl = new URL("../lib/app-url.ts", import.meta.url).href
  const hooks = registerHooks({
    resolve(specifier, context, nextResolve) {
      if (specifier === "@/lib/app-url") return { shortCircuit: true, url: appUrl }
      if (specifier === "./links") {
        return { shortCircuit: true, url: new URL("../lib/links.ts", import.meta.url).href }
      }
      return nextResolve(specifier, context)
    },
  })
  const paddle = await import("../lib/paddle.ts").finally(() => hooks.deregister())
  const original = process.env
  t.after(() => { process.env = original })
  process.env = {
    PADDLE_CLIENT_TOKEN: "test_token",
    PADDLE_ENVIRONMENT: "sandbox",
    PADDLE_BASIC_PRICE_ID: "monthly_basic",
    PADDLE_PRO_PRICE_ID: "monthly_pro",
  }
  const checkout = (plan) => paddle.getPaddleCheckoutConfig({
    plan, userId: "test", email: "test@example.invalid", request: new Request("http://localhost"),
  })
  const sandbox = process.env
  process.env = { ...sandbox, PADDLE_ENVIRONMENT: "production", PADDLE_CLIENT_TOKEN: "live_fixture",
    PADDLE_API_KEY: "pdl_live_fixture", PADDLE_WEBHOOK_SECRET: "fixture" }
  const closed = { basic: false, pro: false }
  assert.deepEqual(paddle.getPricingOptions(null).monthly, closed)
  assert.throws(() => checkout("basic"))
  process.env.PADDLE_APPROVED_CHECKOUT_ORIGIN = "https://pigerplugin.com"
  assert.deepEqual(paddle.getPricingOptions(null).monthly, closed)
  assert.throws(() => checkout("pro"))
  process.env.PADDLE_CHECKOUT_MODE = "test"
  assert.throws(() => checkout("basic"))
  process.env.PADDLE_CHECKOUT_MODE = "public"
  assert.deepEqual(paddle.getPricingOptions(null).monthly, { basic: true, pro: true })
  delete process.env.PADDLE_API_KEY
  assert.deepEqual(paddle.getPricingOptions(null).monthly, closed)
  process.env = sandbox
  assert.throws(() => checkout("pro_yearly"))
  process.env.PADDLE_BASIC_YEARLY_PRICE_ID = "   "
  assert.equal(paddle.getPriceIdForPlan("basic_yearly"), null)
  process.env.PADDLE_BASIC_YEARLY_PRICE_ID = "monthly_pro"
  assert.throws(() => checkout("basic_yearly"))
  assert.equal(paddle.getPlanForPriceId("monthly_pro"), "pro")
  process.env.PADDLE_BASIC_YEARLY_PRICE_ID = "annual_basic"
  assert.deepEqual(paddle.getPricingOptions(null).yearly, { basic: true, pro: false })
  process.env.PADDLE_PRO_YEARLY_PRICE_ID = "annual_basic"
  assert.deepEqual(paddle.getPricingOptions(null).yearly, { basic: false, pro: false })
  process.env.PADDLE_PRO_YEARLY_PRICE_ID = "annual_pro"
  assert.deepEqual(paddle.getPricingOptions(null).yearly, { basic: true, pro: true })
  for (const plan of ["basic", "pro", "basic_yearly", "pro_yearly"]) {
    const config = checkout(plan)
    assert.equal(config.customData.plan, plan)
    assert.equal(paddle.getPlanForPriceId(config.priceId), plan)
  }
})

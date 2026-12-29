import type { LocaleCode } from "@/lib/seo"
import type { BillingPricePlan } from "@/lib/pricing"

type PaddleCheckoutConfig = {
  provider: "paddle"
  token: string
  environment: "production" | "sandbox"
  priceId: string
  successUrl: string
  customerEmail: string
  customData: {
    user_id: string
    plan: BillingPricePlan
  }
}

type PaddleCheckoutResponse = {
  checkout?: PaddleCheckoutConfig
  error?: string
  code?: string
}

type PaddleApi = {
  Initialized?: boolean
  Environment?: {
    set: (environment: "sandbox" | "production") => void
  }
  Initialize: (config: { token: string }) => void
  Update?: (config: Record<string, unknown>) => void
  Checkout: {
    open: (config: {
      settings: {
        displayMode: "overlay"
        theme: "light"
        locale: "ko" | "en" | "ja" | "es" | "pt-BR" | "zh-Hans"
        successUrl: string
        variant: "one-page"
      }
      items: Array<{ priceId: string; quantity: number }>
      customer: { email: string }
      customData: PaddleCheckoutConfig["customData"]
    }) => void
  }
}

declare global {
  interface Window {
    Paddle?: PaddleApi
    __pigmaPaddleScript?: Promise<PaddleApi>
  }
}

function loadPaddle() {
  if (window.Paddle) {
    return Promise.resolve(window.Paddle)
  }

  if (window.__pigmaPaddleScript) {
    return window.__pigmaPaddleScript
  }

  window.__pigmaPaddleScript = new Promise<PaddleApi>((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://cdn.paddle.com/paddle/v2/paddle.js"]',
    )
    const script = existingScript || document.createElement("script")

    script.addEventListener("load", () => {
      if (window.Paddle) {
        resolve(window.Paddle)
      } else {
        reject(new Error("Paddle.js를 불러오지 못했습니다."))
      }
    })
    script.addEventListener("error", () => reject(new Error("Paddle.js를 불러오지 못했습니다.")))

    if (!existingScript) {
      script.src = "https://cdn.paddle.com/paddle/v2/paddle.js"
      script.async = true
      document.head.appendChild(script)
    }
  })

  return window.__pigmaPaddleScript
}

async function openPaddleCheckout(checkout: PaddleCheckoutConfig, locale: LocaleCode) {
  const paddle = await loadPaddle()

  if (!paddle.Initialized) {
    if (checkout.environment === "sandbox") {
      paddle.Environment?.set("sandbox")
    }

    paddle.Initialize({ token: checkout.token })
  }

  paddle.Checkout.open({
    settings: {
      displayMode: "overlay",
      theme: "light",
      locale: locale === "pt-br" ? "pt-BR" : locale === "zh-cn" ? "zh-Hans" : locale,
      successUrl: checkout.successUrl,
      variant: "one-page",
    },
    items: [{ priceId: checkout.priceId, quantity: 1 }],
    customer: { email: checkout.customerEmail },
    customData: checkout.customData,
  })
}

export async function checkout(plan: BillingPricePlan, locale: LocaleCode) {
  const response = await fetch("/api/billing/checkout", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ plan }),
  })
  if (response.status === 401) {
    const period = plan.endsWith("_yearly") ? "yearly" : "monthly"
    const next = "/pricing?billing=" + period
    window.location.assign("/signup?next=" + encodeURIComponent(next))
    return
  }
  const data: PaddleCheckoutResponse = await response.json()
  if (!response.ok || !data.checkout) throw new Error(data.error || "Checkout failed")
  await openPaddleCheckout(data.checkout, locale)
}

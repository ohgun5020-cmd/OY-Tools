import type { Metadata } from "next"

import { FREE_ACCOUNT_BETA_PERIOD_ACTIVE } from "@/lib/beta-flags"
import catalog from "../_components/feature-catalog.json"
import { copy } from "../_components/landing-copy"
import { SimpleSiteFooter, SimpleSiteHeader } from "../_components/PolicyPage"

export const metadata: Metadata = {
  title: "Pricing | PIGER",
  description: "PIGER 무료 계정과 Basic, Pro 플랜의 PSD 내보내기 횟수와 편집 도구를 비교하세요.",
}

const t = copy.ko
const plans = catalog.ko.plans.map(({ name, features }, i) => ({
  name,
  price: ["$0", "$2", "$5"][i],
  period: i === 0 ? "무료" : "매월",
  description: [
    "Figma 프레임을 레이어가 있는 PSD로 내보내세요.",
    "레이어를 정리하고 이미지에서 색을 추출하세요.",
    t.proHint,
  ][i],
  features: i === 0 ? [FREE_ACCOUNT_BETA_PERIOD_ACTIVE ? t.free : t.quota, ...features] : features,
  cta: i === 0 ? "무료로 시작" : name + " 선택",
}))

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-white text-[#050505]">
      <SimpleSiteHeader />
      <section className="bg-[#fffdef] px-6 py-16 sm:px-10 sm:py-20">
        <div className="mx-auto max-w-[1020px] text-center">
          <p className="text-sm font-black tracking-[0.18em] text-[#315d14]">PIGER PRICING</p>
          <h1 className="mt-4 text-[42px] font-black leading-tight sm:text-[60px]">작업에 맞는 요금제</h1>
          <p className="mx-auto mt-5 max-w-[720px] text-[17px] leading-8 text-[#60656b]">
            {FREE_ACCOUNT_BETA_PERIOD_ACTIVE ? t.beta : t.quota + "."} {t.paidNote}
            <br />
            가격은 미국 달러 기준이며 유료 플랜은 매월 결제됩니다.
          </p>
        </div>
      </section>

      <section className="px-6 py-14 sm:px-10 sm:py-20">
        <div className="mx-auto grid max-w-[1020px] gap-5 md:grid-cols-3">
          {plans.map((plan) => (
            <article
              key={plan.name}
              className="flex min-h-[430px] flex-col rounded-lg bg-white p-6 shadow-[0_18px_40px_rgba(15,24,42,0.08)] ring-1 ring-[#e7ecf3]"
            >
              <h2 className="text-xl font-black">{plan.name}</h2>
              <div className="mt-6 flex items-end gap-2">
                <span className="text-5xl font-black">{plan.price}</span>
                <span className="pb-1 text-sm font-bold text-[#60656b]">{plan.period}</span>
              </div>
              <p className="mt-5 text-sm leading-6 text-[#60656b]">{plan.description}</p>
              <ul
                className="mb-7 mt-6 grid gap-3 text-sm leading-5 text-[#30342b]"
                aria-label={plan.name + " 기능"}
              >
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-2">
                    <span className="font-bold text-[#357300]" aria-hidden="true">
                      ✓
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
              <a
                href="/signup"
                className="mt-auto inline-flex h-11 items-center justify-center rounded-lg bg-[#050505] px-5 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-[#315d14]"
              >
                {plan.cta}
              </a>
            </article>
          ))}
        </div>
        <div className="mx-auto mt-10 max-w-[820px] rounded-lg bg-[#fffdef] px-5 py-4 text-center text-sm leading-6 text-[#60656b] ring-1 ring-[#e7ecf3]">
          유료 구독은 취소하기 전까지 자동으로 갱신됩니다.{" "}
          <a href="/terms" className="font-black text-[#315d14]">
            이용약관
          </a>
          ,{" "}
          <a href="/privacy" className="font-black text-[#315d14]">
            개인정보 처리방침
          </a>
          ,{" "}
          <a href="/refund-policy" className="font-black text-[#315d14]">
            환불 정책
          </a>
          을 확인하세요.
        </div>
      </section>
      <SimpleSiteFooter />
    </main>
  )
}

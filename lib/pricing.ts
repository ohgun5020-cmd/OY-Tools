// USD cents. The reference price is always twelve monthly payments.
function paidPlan(name: string, monthlyCents: number, yearlyCents: number, monthlyExports: number) {
  const twelveMonthsCents = monthlyCents * 12
  const savedCents = twelveMonthsCents - yearlyCents
  return {
    name,
    monthlyCents,
    yearlyCents,
    monthlyExports,
    yearlyExports: monthlyExports * 12,
    monthlyEquivalentCents: yearlyCents / 12,
    savedCents,
    discountPercent: Math.round((savedCents * 100) / twelveMonthsCents),
  }
}

export const FREE_PSD_USAGE_LIMIT = 5
export const paidPlans = {
  basic: paidPlan("Basic", 200, 1800, 50),
  pro: paidPlan("Pro", 500, 3600, 300),
}
export const maxDiscountPercent = Math.max(...Object.values(paidPlans).map((plan) => plan.discountPercent))

export type BillingPlan = keyof typeof paidPlans
export type BillingPricePlan = BillingPlan | `${BillingPlan}_yearly`
export type YearlyAvailability = Record<BillingPlan, boolean>

export function formatUsd(cents: number, locale: string) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: cents % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(cents / 100)
}

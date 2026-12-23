import type { Metadata } from "next"
import { accountLocale } from "@/lib/account-routes"
import Home from "../_components/Home"

export const metadata: Metadata = {
  title: "Pricing | PIGER",
  description: "Compare Free, Basic and Pro for Figma to PSD exports, layer cleanup and AI text review.",
}

export default async function PricingPage() {
  return <Home locale={await accountLocale()} pricingOnly />
}

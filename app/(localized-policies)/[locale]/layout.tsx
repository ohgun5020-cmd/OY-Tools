import { notFound } from "next/navigation"
import type { ReactNode } from "react"
import { isLocaleCode } from "@/lib/locales"

export default async function PolicyLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  if (!isLocaleCode((await params).locale)) notFound()
  return children
}

import type { Metadata } from "next"
import type React from "react"

import { buildPigmaMetadata } from "@/lib/seo"

export const metadata: Metadata = buildPigmaMetadata("zh-cn")

export default function SimplifiedChineseLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <>{children}</>
}

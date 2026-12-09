import { NextResponse } from "next/server"

import { isAdminUser } from "@/lib/admin"
import { getCurrentUser, getRecentPluginActivity } from "@/lib/auth"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const headers = { "Cache-Control": "private, no-store" }

export async function GET() {
  const user = await getCurrentUser()
  if (!isAdminUser(user)) {
    return NextResponse.json(
      { error: "관리자 권한이 필요합니다." },
      { status: user ? 403 : 401, headers },
    )
  }

  return NextResponse.json(getRecentPluginActivity(), { headers })
}

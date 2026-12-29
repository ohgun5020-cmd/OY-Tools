import { NextResponse } from "next/server"

import { isAdminUser } from "@/lib/admin"
import { getPluginAccess, setPluginView } from "@/lib/auth"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type",
  "Access-Control-Max-Age": "600",
  "Cache-Control": "no-store",
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers })
}

export async function POST(request: Request) {
  const token = request.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1]?.trim()
  const access = token && getPluginAccess(token)
  if (!access) return NextResponse.json({ ok: false }, { status: 401, headers })
  if (!isAdminUser(access.user)) return NextResponse.json({ ok: false }, { status: 403, headers })

  const data: unknown = await request.json().catch(() => null)
  if (!data || typeof data !== "object" || !("mode" in data) ||
      (data.mode !== "admin" && data.mode !== "customer") ||
      Object.keys(data).some(key => key !== "mode" && key !== "ifRevision")) {
    return NextResponse.json({ ok: false }, { status: 400, headers })
  }
  const ifRevision = "ifRevision" in data ? data.ifRevision : undefined
  if (ifRevision !== undefined && (typeof ifRevision !== "number" || !Number.isSafeInteger(ifRevision) || ifRevision < 0)) {
    return NextResponse.json({ ok: false }, { status: 400, headers })
  }
  const result = setPluginView(access.user.id, data.mode, ifRevision ?? null)
  return NextResponse.json({ ok: true, ...result }, { headers })
}

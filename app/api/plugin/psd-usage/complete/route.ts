import { NextResponse } from "next/server"

import { consumePsdUsage, getPluginAccess, getUnlimitedPsdUsage } from "@/lib/auth"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type",
  "Access-Control-Max-Age": "600",
  "Cache-Control": "no-store",
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers })
}

// Only clients explicitly granted recordOnSuccess call this endpoint. Never
// turn a delayed completion into a charge, even after a downgrade or rollback.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const token = request.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1] ?? ""
  const access = getPluginAccess(token)
  if (!access) {
    return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401, headers })
  }
  const key = typeof body?.idempotencyKey === "string" ? body.idempotencyKey.trim() : ""
  if (!key || key.length > 200) {
    return NextResponse.json({ ok: false, error: "Invalid export key." }, { status: 400, headers })
  }
  const usage = getUnlimitedPsdUsage(access.user)
  if (!usage) {
    return NextResponse.json({ ok: false, code: "psd_plan_changed" }, { status: 409, headers })
  }
  const result = consumePsdUsage(
    access.user,
    { idempotencyKey: key, amount: body.amount, source: "plugin-psd-complete" },
    access.recordActivity,
  )
  return NextResponse.json({ ok: true, duplicate: result.duplicate, usage: result.usage }, { headers })
}

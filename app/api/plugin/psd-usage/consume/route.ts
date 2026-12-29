import { NextResponse } from "next/server"

import { consumePsdUsage, getPluginAccess, getUnlimitedPsdUsage } from "@/lib/auth"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    "Access-Control-Max-Age": "600",
    "Cache-Control": "no-store",
  }
}

function getBearerToken(request: Request) {
  const authorization = request.headers.get("authorization") || ""
  const match = authorization.match(/^Bearer\s+(.+)$/i)
  return match ? match[1].trim() : ""
}

async function readJsonBody(request: Request): Promise<Record<string, unknown>> {
  try {
    const body = await request.json()
    return body && typeof body === "object" ? (body as Record<string, unknown>) : {}
  } catch (error) {
    return {}
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders(),
  })
}

export async function POST(request: Request) {
  const body = await readJsonBody(request)
  const access = getPluginAccess(getBearerToken(request))

  if (!access) {
    return NextResponse.json(
      {
        ok: false,
        error: "Unauthorized.",
      },
      {
        status: 401,
        headers: corsHeaders(),
      },
    )
  }

  const { user } = access
  const idempotencyKey = typeof body.idempotencyKey === "string" ? body.idempotencyKey : null
  const source = typeof body.source === "string" ? body.source : "plugin"
  const amount = body.amount
  // The client flag only negotiates the protocol. Authorize against fresh
  // server data on every click, including cached or previously unlimited users.
  if (body.deferUnlimited === true && idempotencyKey?.trim() && idempotencyKey.length <= 200) {
    const usage = getUnlimitedPsdUsage(user)
    if (usage) {
      return NextResponse.json(
        { ok: true, recordOnSuccess: true, usage },
        { headers: corsHeaders() },
      )
    }
  }

  const result = consumePsdUsage(user, { idempotencyKey, source, amount }, access.recordActivity)

  if (!result.allowed) {
    return NextResponse.json(
      {
        ok: false,
        code: "psd_quota_exceeded",
        error: "PSD quota exceeded.",
        usage: result.usage,
      },
      {
        status: 403,
        headers: corsHeaders(),
      },
    )
  }

  return NextResponse.json(
    {
      ok: true,
      duplicate: result.duplicate,
      usage: result.usage,
    },
    {
      headers: corsHeaders(),
    },
  )
}

import { NextResponse } from "next/server"

import { getPluginAppUrl } from "@/lib/app-url"
import { isAdminUser } from "@/lib/admin"
import { getPluginConnectionRequest, getPluginView, getPsdUsage } from "@/lib/auth"
import { getPlanEntitlement } from "@/lib/plan-entitlements"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    "Cache-Control": "no-store",
  }
}

function isConnectionPart(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{16,160}$/.test(value)
}

function webLinks(request: Request) {
  const appUrl = getPluginAppUrl(request)
  return {
    connect: `${appUrl}/plugin/connect`,
    dashboard: `${appUrl}/dashboard`,
    billing: `${appUrl}/dashboard#billing`,
    psdUsage: `${appUrl}/api/plugin/psd-usage`,
    psdUsageConsume: `${appUrl}/api/plugin/psd-usage/consume`,
    psdUsageComplete: `${appUrl}/api/plugin/psd-usage/complete`,
    psdUsageRelease: `${appUrl}/api/plugin/psd-usage/release`,
    pricing: `${appUrl}/#pricing`,
    ai: `${appUrl}/api/plugin/ai`,
    magnificCredits: `${appUrl}/api/plugin/magnific/credits`,
    magnificUpscale: `${appUrl}/api/plugin/magnific/upscale`,
    magnificEdit: `${appUrl}/api/plugin/magnific/edit`,
    magnificRemoveBackground: `${appUrl}/api/plugin/magnific/remove-background`,
    magnificChangeCamera: `${appUrl}/api/plugin/magnific/change-camera`,
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders(),
  })
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const requestId = url.searchParams.get("requestId")
  const secret = url.searchParams.get("secret")

  if (!isConnectionPart(requestId) || !isConnectionPart(secret)) {
    return NextResponse.json({ status: "invalid", links: webLinks(request) }, { status: 400, headers: corsHeaders() })
  }

  const result = getPluginConnectionRequest(requestId, secret)
  if (result.status !== "connected") {
    return NextResponse.json({ status: result.status, links: webLinks(request) }, { headers: corsHeaders() })
  }

  return NextResponse.json(
    {
      status: "connected",
      token: result.token,
      tokenExpiresAt: result.tokenExpiresAt,
      user: {
        name: result.user.name,
        email: result.user.email,
        plan: result.user.plan,
        planStatus: result.user.planStatus,
        planRenewsAt: result.user.planRenewsAt,
        avatarUrl: result.user.avatarUrl,
        createdAt: result.user.createdAt,
        isAdmin: isAdminUser(result.user),
        pluginView: isAdminUser(result.user) ? getPluginView(result.user.id) : undefined,
        entitlement: getPlanEntitlement(result.user),
        psdUsage: getPsdUsage(result.user),
      },
      links: webLinks(request),
    },
    { headers: corsHeaders() },
  )
}

import { NextResponse } from "next/server"

import { getPluginAppUrl } from "@/lib/app-url"
import { isAdminUser } from "@/lib/admin"
import { getPluginView, getPsdUsage, getUserByPluginAccessToken } from "@/lib/auth"
import { getPlanEntitlement } from "@/lib/plan-entitlements"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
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

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders(),
  })
}

export async function GET(request: Request) {
  const user = getUserByPluginAccessToken(getBearerToken(request))
  const appUrl = getPluginAppUrl(request)

  return NextResponse.json(
    {
      authenticated: Boolean(user),
      user: user
        ? {
            name: user.name,
            email: user.email,
            plan: user.plan,
            planStatus: user.planStatus,
            planRenewsAt: user.planRenewsAt,
            avatarUrl: user.avatarUrl,
            createdAt: user.createdAt,
            isAdmin: isAdminUser(user),
            pluginView: isAdminUser(user) ? getPluginView(user.id) : undefined,
            entitlement: getPlanEntitlement(user),
            psdUsage: getPsdUsage(user),
          }
        : null,
      links: {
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
      },
    },
    {
      headers: corsHeaders(),
    },
  )
}

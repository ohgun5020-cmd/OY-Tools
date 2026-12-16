import { createFigmaLink, readFigmaConfig } from "@/lib/figma-comments"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

// All actions share the one live web process. A restart expires outstanding
// login challenges. Already issued encrypted grants survive a restart.
const runtimeState = globalThis as typeof globalThis & { pigerFigmaLink?: ReturnType<typeof createFigmaLink> }

async function handle(request: Request) {
  if (!runtimeState.pigerFigmaLink) {
    const config = readFigmaConfig()
    if (!config) return Response.json({ ready: false }, { status: 503, headers: { "Cache-Control": "no-store" } })
    runtimeState.pigerFigmaLink = createFigmaLink(config)
  }
  return runtimeState.pigerFigmaLink(request)
}

export { handle as GET, handle as POST, handle as OPTIONS }

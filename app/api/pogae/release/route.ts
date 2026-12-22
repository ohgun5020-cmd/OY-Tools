import { makeStoreReader } from "@/lib/pogae-store"

export const dynamic = "force-dynamic"
const readStore = makeStoreReader()

export async function GET() {
  return Response.json(await readStore(), { headers: { "Cache-Control": "no-store" } })
}

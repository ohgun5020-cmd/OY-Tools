import { readFile } from "node:fs/promises"
import path from "node:path"

// Keep the standalone Pogae document independent of the PIGER app shell.
export const dynamic = "force-static"

export async function GET() {
  const html = await readFile(path.join(process.cwd(), "app", "pogae", "index.html"), "utf8")
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  })
}

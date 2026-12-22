const itemId = "jpcjecndbkoginanifidancoejcgkkan"
const store = "https://chromewebstore.google.com"
const installUrl = store + "/detail/" + itemId
const checkInterval = 5 * 60_000
const failureInterval = 60_000

type Availability = "available" | "pending" | "unknown"

function isListing(url: string) {
  try {
    const { origin, pathname } = new URL(url)
    const parts = pathname.split("/").filter(Boolean)
    return origin === store && parts[0] === "detail" && parts.at(-1) === itemId &&
      (parts.length === 2 || (parts.length === 3 && parts[1] !== "empty-title"))
  } catch {
    return false
  }
}

// A private item can return HTTP 200 with generic store metadata.
export function listingState(url: string, html: string): Availability {
  if (url.startsWith(store + "/detail/empty-title/" + itemId)) return "pending"
  if (!isListing(url)) return "unknown"
  const meta = new Map<string, string>()
  for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
    const property = tag.match(/\bproperty\s*=\s*["'](og:title|og:url)["']/i)
    const content = tag.match(/\bcontent\s*=\s*["']([^"']*)["']/i)
    if (property && content) meta.set(property[1].toLowerCase(), content[1])
  }
  if (!isListing(meta.get("og:url") ?? "") || !/\bPogae\b/i.test(meta.get("og:title") ?? "")) return "unknown"
  return />\s*Add to Chrome\s*</i.test(html) ? "available" : "pending"
}

async function checkStore(): Promise<Availability> {
  const res = await fetch(installUrl + "?hl=en", {
    cache: "no-store",
    headers: { "Accept-Language": "en-US,en;q=0.9" },
    signal: AbortSignal.timeout(6500),
  })
  if (!res.ok || !res.headers.get("content-type")?.includes("text/html")) {
    await res.body?.cancel()
    return "unknown"
  }
  return listingState(res.url, await res.text())
}

// Coalesce cold starts and keep the last verified state on transient errors.
export function makeStoreReader(check = checkStore, now = Date.now) {
  let state: Availability = "unknown"
  let expires = 0
  let pending: Promise<void> | undefined

  async function refresh() {
    const result = await check().catch(() => "unknown" as const)
    if (result !== "unknown") state = result
    expires = now() + (result === "unknown" ? failureInterval : checkInterval)
  }

  return async () => {
    if (now() >= expires) {
      pending ??= refresh().finally(() => { pending = undefined })
      await pending
    }
    return {
      state,
      url: state === "available" ? installUrl : null,
      nextCheckSeconds: Math.max(1, Math.ceil((expires - now()) / 1000)),
    }
  }
}

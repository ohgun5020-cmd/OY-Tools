import { createCipheriv, createDecipheriv, createHash, hkdfSync, randomBytes, randomInt } from "node:crypto"

const site = "https://pigerplugin.com"
const base = site + "/api/plugin/figma"
const callback = base + "/callback"
const cookieName = "__Host-piger-figma"
const lifetime = 4 * 60 * 1000
const scopes = "file_content:read,file_comments:read,file_comments:write"
const nonce = () => randomBytes(32).toString("base64url")
const digest = (text: string) => createHash("sha256").update(text).digest("base64url")
const validNonce = (s: string | null): s is string => Boolean(s && /^[a-zA-Z0-9_-]{43}$/.test(s))
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Piger-Plugin",
}
const common = {
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin",
  "X-Frame-Options": "DENY",
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self' https://www.figma.com https://figma.com",
}
type Config = { clientId: string; clientSecret: string }
type Grant = { token: string; expiresAt: number; owner: string }
type Link = {
  deadline: number
  display: string
  state: string
  verifier: string
  browserHash?: string
  step: "new" | "confirm" | "started" | "exchanging" | "done" | "denied"
  sealed?: string
}

export function readFigmaConfig(): Config | null {
  try {
    const obj = JSON.parse(process.env.PIGER_FIGMA_OAUTH || "{}")
    if (/^[a-zA-Z0-9_-]{4,256}$/.test(obj.clientId || "") && /^[!-~]{8,2048}$/.test(obj.clientSecret || "")) {
      return { clientId: obj.clientId, clientSecret: obj.clientSecret }
    }
  } catch { /* This optional integration stays disabled until configured. */ }
  return null
}

function json(status: number, data: object = {}) {
  return Response.json(data, { status, headers: { ...common, ...cors } })
}

function cookie(value: string) {
  return cookieName + "=" + value + "; Path=/; Max-Age=" + (value ? lifetime / 1000 : 0) + "; Secure; HttpOnly; SameSite=Lax"
}

function page(status: number, title: string, text: string, form = "", browser = "") {
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>PIGER · Figma</title><style>
*{box-sizing:border-box}body{margin:0;background:#f4f7fb;color:#1b2940;font:16px/1.6 system-ui,sans-serif}
main{max-width:460px;margin:12vh auto;padding:36px;background:white;border:1px solid #e2e8f2;border-radius:20px}
strong{color:#1959c2}h1{font-size:23px;line-height:1.35}p{color:#40516a}b{display:block;letter-spacing:.18em;font-size:28px}
button{margin:14px 0;padding:13px 18px;color:white;background:#1557cc;font:inherit;border:none;border-radius:8px;cursor:pointer}a{color:#1959c2}
</style><main><strong>PIGER / Figma</strong><h1>${title}</h1><p>${text}</p>${form}
<small><a href="/privacy">Privacy</a> · <a href="/terms">Terms</a></small></main></html>`,
    { status, headers: { ...common, "Content-Type": "text/html; charset=utf-8", "Set-Cookie": cookie(browser) } })
}

function invalid() {
  return page(400, "Connection not completed", "Return to PIGER and start again. 연결을 완료하지 못했습니다. PIGER에서 다시 시작해 주세요.")
}

// The Figma app secret never leaves this process. Keep only a short-lived
// encrypted grant while the same initiating plugin polls for its result.
export function createFigmaLink(config: Config, exchange: typeof fetch = fetch, now = Date.now) {
  const sessions = new Map<string, Link>()
  const starts = new Map<string, { count: number; until: number }>()
  const key = Buffer.from(hkdfSync("sha256", config.clientSecret, config.clientId, "piger/figma/grant/v1", 32))
  function seal(grant: Grant) {
    const iv = randomBytes(12)
    const cipher = createCipheriv("aes-256-gcm", key, iv)
    const body = Buffer.concat([cipher.update(JSON.stringify(grant)), cipher.final()])
    return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64url")
  }
  function open(sealed: string) {
    try {
      if (!/^[A-Za-z0-9_-]{60,4096}$/.test(sealed)) return null
      const bytes = Buffer.from(sealed, "base64url")
      const decipher = createDecipheriv("aes-256-gcm", key, bytes.subarray(0, 12))
      decipher.setAuthTag(bytes.subarray(12, 28))
      const grant: Grant = JSON.parse(Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]).toString())
      if (grant.expiresAt > now() && grant.token) return grant
    } catch { /* Another app, tampered data, or an expired key. */ }
    return null
  }
  function start(request: Request) {
    const time = now()
    const ip = (request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",").pop() || "shared").trim()
    const who = digest(ip)
    for (const [k, v] of starts) if (v.until <= time) starts.delete(k)
    const limit = starts.get(who) || { count: 0, until: time + 60000 }
    if (limit.count >= 20 || sessions.size >= 600 || starts.size >= 2000) return json(429)
    limit.count++
    starts.set(who, limit)
    const ticket = nonce()
    const id = digest(ticket)
    const link: Link = {
      step: "new", state: nonce(), verifier: nonce(), deadline: time + lifetime,
      display: String(randomInt(100000, 1000000))
    }
    sessions.set(id, link)
    setTimeout(() => sessions.delete(id), lifetime).unref()
    return json(200, { url: base + "/authorize?request=" + id, ticket, display: link.display })
  }
  async function browser(request: Request, url: URL, action: string) {
    const presented = request.headers.get("cookie")?.split(/; */).find(v => v.startsWith(cookieName + "="))?.slice(cookieName.length + 1)
    const entry = url.searchParams.get("request")
    if (action === "authorize" && request.method === "GET") {
      const link = validNonce(entry) && sessions.get(entry)
      if (!link || !["new","confirm"].includes(link.step)) return invalid()
      const browser = nonce()
      link.browserHash = digest(browser)
      link.step = "confirm"
      return page(200, "Connect PIGER Comments", "Continue only if this number matches the one shown in your Figma plugin. Never approve a link sent by someone else.<br>Figma 플러그인에 표시된 번호가 같을 때만 계속하세요.",
        `<b>${link.display}</b><form action="/api/plugin/figma/authorize?request=${entry}" method="post"><button type="submit">Continue to Figma · 계속</button></form>`, browser)
    }
    if (!presented || !validNonce(presented)) return invalid()
    const browserHash = digest(presented)
    if (action === "authorize" && request.method === "POST") {
      const link = validNonce(entry) && sessions.get(entry)
      if (request.headers.get("origin") !== site || !link || link.browserHash !== browserHash || link.step !== "confirm") return invalid()
      link.step = "started"
      const params = new URLSearchParams({
        client_id: config.clientId, redirect_uri: callback, scope: scopes, state: link.state,
        code_challenge: digest(link.verifier), code_challenge_method: "S256", response_type: "code"
      })
      return new Response(null, { status: 303, headers: { ...common, Location: "https://www.figma.com/oauth?" + params } })
    }
    const state = url.searchParams.get("state")
    if (action !== "callback" || request.method !== "GET" || !validNonce(state)) return invalid()
    const link = Array.from(sessions.values()).find(item => item.state === state && item.browserHash === browserHash)
    if (!link || link.step !== "started") return invalid()
    link.step = "exchanging"
    const code = url.searchParams.get("code")
    if (code && code.length <= 4096 && !url.searchParams.has("error")) {
      try {
        const response = await exchange("https://api.figma.com/v1/oauth/token", {
          method: "POST", redirect: "error", cache: "no-store", signal: AbortSignal.timeout(20000),
          headers: {
            Authorization: "Basic " + Buffer.from(config.clientId + ":" + config.clientSecret).toString("base64"),
            "Content-Type": "application/x-www-form-urlencoded"
          },
          body: new URLSearchParams({ redirect_uri: callback, code, grant_type: "authorization_code", code_verifier: link.verifier })
        })
        if (response.ok) {
          const data = await response.json()
          const seconds = Math.min(Number(data.expires_in) || 3600, 90 * 86400)
          if (typeof data.access_token === "string" && data.access_token && seconds > 0 && sessionsHas(link)) {
            link.sealed = seal({ token: data.access_token, owner: String(data.user_id_string || ""), expiresAt: now() + seconds * 1000 })
          }
        }
      } catch { /* Never expose credentials, authorization codes, or upstream errors. */ }
    }
    link.verifier = ""
    link.step = link.sealed ? "done" : "denied"
    if (!link.sealed) return invalid()
    return page(200, "Figma connected", "You can close this window and return to PIGER. 연결됐습니다. 이 창을 닫고 Figma로 돌아가세요.")
  }
  function sessionsHas(link: Link) {
    return link.deadline > now() && Array.from(sessions.values()).includes(link)
  }
  return async function handle(request: Request) {
    const url = new URL(request.url)
    const action = url.pathname.split("/").pop()
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...common, ...cors } })
    if (action === "health" && request.method === "GET") return json(200, { service: "piger-figma", ready: true })
    for (const [id, link] of sessions) if (link.deadline <= now()) sessions.delete(id)
    if (action === "authorize" || action === "callback") return browser(request, url, action)
    if (request.headers.get("x-piger-plugin") !== "comment-copy" || url.search) return json(403)
    if (action === "start" && request.method === "POST") return start(request)
    const bearer = request.headers.get("authorization")?.match(/^Bearer ([A-Za-z0-9_-]{1,4096})$/)?.[1]
    if (!bearer) return json(401)
    if (action === "restore" && request.method === "POST") {
      const account = open(bearer)
      return account ? json(200, account) : json(401)
    }
    if (!validNonce(bearer)) return json(401)
    const id = digest(bearer)
    const link = sessions.get(id)
    if (action === "cancel" && request.method === "POST") {
      sessions.delete(id)
      return new Response(null, { status: 204, headers: { ...common, ...cors } })
    }
    if (action !== "result" || request.method !== "GET" || !link) return json(404)
    if (link.step !== "done" && link.step !== "denied") return json(202)
    sessions.delete(id)
    const account = link.sealed && open(link.sealed)
    return account ? json(200, { ...account, sealed: link.sealed }) : json(403)
  }
}

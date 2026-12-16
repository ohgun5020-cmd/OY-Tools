import { test } from "node:test"
import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { createFigmaLink } from "../lib/figma-comments.ts"

const base = "https://pigerplugin.com/api/plugin/figma/"
const config = { clientId: "test-app", clientSecret: "dummy-local-test-secret" }
const make = (handler, action, ticket = "", verb = "POST") => handler(new Request(base + action, {
  method: verb, headers: { "x-piger-plugin": "comment-copy", ...(ticket ? { Authorization: "Bearer " + ticket } : {}) }
}))
const start = async handler => (await make(handler, "start")).json()
const poll = (handler, ticket) => make(handler, "result", ticket, "GET")
async function launch(handler, job) {
  const page = await handler(new Request(job.url))
  const text = await page.text()
  assert.ok(text.includes(job.display))
  assert.ok(!text.includes(job.ticket))
  const cookie = page.headers.get("set-cookie").split(";")[0]
  const headers = { cookie, origin: "https://pigerplugin.com" }
  const confirm = await handler(new Request(job.url, { method: "POST", headers }))
  assert.equal(confirm.status, 303)
  const auth = new URL(confirm.headers.get("location"))
  assert.equal(auth.origin, "https://www.figma.com")
  assert.equal(auth.searchParams.get("redirect_uri"), base + "callback")
  assert.equal(auth.searchParams.get("code_challenge_method"), "S256")
  assert.equal(auth.searchParams.get("scope"), "file_content:read,file_comments:read,file_comments:write")
  assert(!auth.href.includes(config.clientSecret))
  const url = base + "callback?state=" + auth.searchParams.get("state") + "&code=unit-code"
  return { auth, url, headers, callback: () => handler(new Request(url, { headers })) }
}
test("only the initiating client receives the grant once, with PKCE and no refresh token", async () => {
  let grant
  const link = createFigmaLink(config, async (url, options) => {
    grant = { url, options }
    return Response.json({ access_token: "test-access", refresh_token: "unused", expires_in: 3600, user_id_string: "1234" })
  })
  const job = await start(link)
  assert.equal((await poll(link,job.ticket)).status,202)
  const flow = await launch(link,job)
  const callback = await flow.callback()
  assert.equal(callback.status,200)
  assert(!/test-access|unused|unit-code/.test(await callback.text()))
  assert.equal(callback.headers.get("cache-control"),"no-store")
  assert.equal(grant.url,"https://api.figma.com/v1/oauth/token")
  assert.equal(grant.options.body.get("code"),"unit-code")
  assert.equal(grant.options.body.get("redirect_uri"),base+"callback")
  const proof = createHash("sha256").update(grant.options.body.get("code_verifier")).digest("base64url")
  assert.equal(proof,flow.auth.searchParams.get("code_challenge"))
  assert.equal((await flow.callback()).status,400)
  assert.equal((await poll(link,flow.auth.searchParams.get("state"))).status,404)
  const result = await (await poll(link,job.ticket)).json()
  assert.equal(result.token,"test-access")
  assert.equal(result.owner,"1234")
  assert.ok(result.sealed && !result.sealed.includes("test-access"))
  assert(!JSON.stringify(result).includes("unused"))
  assert.equal((await poll(link,job.ticket)).status,404)
  assert.equal((await make(createFigmaLink(config),"restore",result.sealed)).status,200)
  assert.equal((await make(link,"restore","invalid"+result.sealed)).status,401)
  const expired = createFigmaLink(config,fetch,()=>Date.now()+3700000)
  assert.equal((await make(expired,"restore",result.sealed)).status,401)
})
test("wrong browser, cross-site form, cancelled, rejected and expired requests fail closed", async () => {
  let time=0
  let calls=0
  const link=createFigmaLink(config,async()=>{calls++;return new Response(null,{status:403})},()=>time)
  const job=await start(link)
  const flow=await launch(link,job)
  const other=await start(link)
  const otherPage=await link(new Request(other.url))
  const cookie=otherPage.headers.get("set-cookie").split(";")[0]
  assert.equal((await link(new Request(other.url,{method:"POST",headers:{cookie,origin:"https://other.example"}}))).status,400)
  assert.equal((await link(new Request(flow.url,{headers:{cookie}}))).status,400)
  assert.equal((await link(new Request(flow.url))).status,400)
  assert.equal((await make(link,"cancel",job.ticket)).status,204)
  assert.equal((await flow.callback()).status,400)
  assert.equal(calls,0)
  const denied=await start(link)
  assert.equal((await (await launch(link,denied)).callback()).status,400)
  assert.equal((await poll(link,denied.ticket)).status,403)
  time=241000
  assert.equal((await poll(link,other.ticket)).status,404)
  assert.equal(calls,1)
})
test("limits login starts, handles preflight and never accepts a file or comment payload", async () => {
  const handler=createFigmaLink(config)
  assert.equal((await handler(new Request(base+"start",{method:"POST"}))).status,403)
  assert.equal((await handler(new Request(base+"start",{method:"OPTIONS"}))).status,204)
  assert.equal((await make(handler,"clip","")).status,401)
  for(let i=0;i<20;i++) assert.equal((await make(handler,"start")).status,200)
  assert.equal((await make(handler,"start")).status,429)
})

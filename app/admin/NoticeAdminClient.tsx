"use client"

import { useEffect, useState } from "react"
import { ArrowRight, ArrowUpRight, Check, CircleCheck, Info, Plus, Send, Trash2 } from "lucide-react"
import type { NoticeItem, NoticeLocaleContent, NoticePayload, NoticeVersionInfo } from "@/lib/notices"
import { languages } from "../_components/landing-copy"
import Modal from "../_components/Modal"

const langLabels: Record<string, string> = {
  ko: "한국어",
  en: "영어",
  ja: "일본어",
  es: "스페인어",
  "pt-br": "포르투갈어 (BR)",
  "zh-cn": "중국어 (간체)",
}
const types = { release: "릴리스", update: "업데이트", notice: "공지", maintenance: "점검" }
const levels = { info: "일반", success: "성공", warning: "주의", critical: "긴급" }
const codes = Object.keys(languages)
const empty = { title: "", body: "", bullets: [] }
const kst = (iso: string) => (iso ? new Date(Date.parse(iso) + 9 * 3600000).toISOString().slice(0, 16) : "")
const display = (iso: string) => kst(iso).replace("T", " ").replaceAll("-", ".") + " KST"
type Props = { versionOnly: boolean; notify: (message: string) => void }
function textOf(item: NoticeItem, lang: string, base: string) {
  return lang === base ? item : { ...empty, ...item.locales?.[lang] }
}
function complete(text: Partial<NoticeLocaleContent>) {
  return Boolean(text.title?.trim() && text.body?.trim())
}
function hasCopy(text: Partial<NoticeLocaleContent>) {
  return Boolean(text.title?.trim() || text.body?.trim() || text.bullets?.some((v) => v.trim()))
}

export default function NoticeAdminClient(props: Props) {
  const [initial, setInitial] = useState<NoticePayload | null>(null)
  const [url, setUrl] = useState("")
  const [error, setError] = useState("")
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setError("")
    fetch("/api/admin/notices?editor=1", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        const json = await response.json()
        if (!response.ok || !json.payload) throw new Error()
        setInitial(json.payload)
        setUrl(json.noticeUrl)
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError("기존 공지를 불러오지 못했습니다. 저장소 연결과 로그인 상태를 확인해 주세요.")
      })
    return () => controller.abort()
  }, [retry])
  if (!initial)
    return (
      <section className="pa-empty pa-panel" role="status">
        {error ? (
          <>
            {error}{" "}
            <button className="pa-btn" onClick={() => setRetry((v) => v + 1)}>
              다시 시도
            </button>
          </>
        ) : (
          "공지와 버전 정보를 불러오는 중…"
        )}
      </section>
    )
  return <Editor {...props} initial={initial} url={url} />
}

function Editor({ initial, versionOnly, notify, url }: Props & { initial: NoticePayload; url: string }) {
  const [saved, setSaved] = useState(initial)
  const [items, setItems] = useState(initial.items)
  const [version, setVersion] = useState(initial.version)
  const [index, setIndex] = useState(0)
  const [lang, setLang] = useState("ko")
  const [confirm, setConfirm] = useState<"notices" | "version" | "delete" | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const item = items[index]
  const base = saved.defaultLocale
  const current = item ? textOf(item, lang, base) : empty
  const changed = JSON.stringify(items) !== JSON.stringify(saved.items)
  const edited = JSON.stringify(version) !== JSON.stringify(saved.version)
  const finished = item ? codes.filter((k) => complete(textOf(item, k, base))).length : 0
  useEffect(() => {
    if (!changed && !edited) return
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = true
    }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [changed, edited])
  function update(patch: Partial<NoticeItem>) {
    setItems((prev) => prev.map((n, i) => (i === index ? { ...n, ...patch } : n)))
  }
  function translate(patch: Partial<NoticeLocaleContent>) {
    if (lang === base) {
      const locales = { ...item.locales }
      if (locales[base]) locales[base] = { ...locales[base], ...patch }
      update({ ...patch, locales })
    } else update({ locales: { ...item.locales, [lang]: { ...current, ...patch } } })
  }
  function add() {
    setItems([
      {
        ...empty,
        id: "notice-" + Date.now(),
        type: "update",
        severity: "info",
        publishedAt: new Date().toISOString(),
        visible: true,
      },
      ...items,
    ])
    setIndex(0)
    setLang(base)
    setError("")
  }
  function review(mode: "version" | "notices") {
    setError("")
    if (mode === "notices") {
      const ids = new Set<string>()
      for (const [i, n] of items.entries()) {
        const fail = (msg: string, language = base) => {
          setIndex(i)
          setLang(language)
          setError(msg)
        }
        if (!n.id.trim() || ids.has(n.id)) return fail("공지 ID가 비어 있거나 중복됩니다.")
        ids.add(n.id)
        if (!n.publishedAt) return fail("게시 일시를 입력해 주세요.")
        if (!hasCopy(n) || (n.visible && !complete(n))) return fail("기본 언어의 제목과 본문을 작성해 주세요.")
        for (const k of codes) {
          const text = textOf(n, k, base)
          if (n.visible && hasCopy(text) && !complete(text))
            return fail("작성 중인 번역의 제목과 본문을 완성하거나 비워 주세요.", k)
          if (text.bullets.length > 8 || text.bullets.some((line) => line.length > 160))
            return fail("변경 사항은 한 줄 160자, 최대 8줄입니다.", k)
        }
        if (n.url && !validUrl(n.url)) return fail("링크는 https://로 시작해야 합니다.")
      }
    } else if (
      ![version.latest, version.minimumSupported].every((v) => /^[0-9][a-zA-Z0-9.+_-]{0,31}$/.test(v)) ||
      !version.channel.trim() ||
      !validUrl(version.communityUrl)
    ) {
      setError("버전 번호, 배포 채널과 HTTPS 링크를 확인해 주세요.")
      return
    }
    setConfirm(mode)
  }
  async function save() {
    if (busy || !confirm) return
    if (confirm === "delete") {
      setItems(items.filter((_, i) => index !== i))
      setIndex(0)
      setConfirm(null)
      setError("")
      return
    }
    const isVersion = confirm === "version"
    setBusy(true)
    setError("")
    try {
      const response = await fetch("/api/admin/notices", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isVersion ? { ...saved, version } : { ...saved, items }),
      })
      const data = await response.json()
      if (!response.ok || !data.payload) throw new Error(data.error || "저장할 수 없습니다.")
      const fresh: NoticePayload = data.payload
      setSaved(fresh)
      if (isVersion) setVersion(fresh.version)
      else {
        setItems(fresh.items)
        setIndex(Math.min(index, Math.max(fresh.items.length - 1, 0)))
      }
      notify(isVersion ? "플러그인에 표시할 버전을 저장했어요." : "공지를 저장했어요. 캐시 갱신 후 반영됩니다.")
    } catch (e) {
      setError(e instanceof Error ? e.message : "저장하지 못했습니다. 다시 시도해 주세요.")
    } finally {
      setBusy(false)
      setConfirm(null)
    }
  }
  const isDelete = confirm === "delete"
  const isVersion = confirm === "version"
  const heading = isDelete
    ? "공지 목록에서 삭제할까요?"
    : isVersion
      ? "버전 정보를 저장할까요?"
      : "공지를 게시할까요?"
  const action = isDelete ? "목록에서 삭제" : isVersion ? "버전 정보 저장" : "공지 게시"
  return (
    <>
      {error && (
        <p className="pa-warning" role="alert">
          <Info />
          {error}
        </p>
      )}
      {versionOnly ? (
        <VersionForm
          version={version}
          change={setVersion}
          cancel={() => {
            setVersion(saved.version)
            setError("")
          }}
          submit={() => review("version")}
          edited={edited}
        />
      ) : (
        <>
          <header className="pa-heading">
            <div>
              <h1>공지 관리</h1>
              <p>언어별 문구를 작성하고 플러그인에 표시될 내용을 확인하세요.</p>
            </div>
            <button className="pa-btn dark" disabled={!changed} onClick={() => review("notices")}>
              게시 전 확인 <ArrowRight />
            </button>
          </header>
          <div className="pa-edit">
            <section className="pa-panel pa-fields">
              <div className="pa-notice-choice">
                <select
                  aria-label="공지 선택"
                  value={index}
                  disabled={!item}
                  onChange={(e) => {
                    setIndex(+e.target.value)
                    setError("")
                  }}
                >
                  {items.map((n, i) => (
                    <option key={i} value={i}>
                      {n.visible ? "" : "[숨김] "}
                      {textOf(n, lang, base).title || n.title || "새 공지 " + (i + 1)}
                    </option>
                  ))}
                </select>
                <button className="pa-btn" onClick={add} disabled={items.length >= 24}>
                  새 공지 <Plus />
                </button>
              </div>
              {!item ? (
                <p className="pa-empty">등록된 공지가 없습니다. 새 공지를 추가해 주세요.</p>
              ) : (
                <>
                  <div className="pa-langs">
                    {codes.map((k) => (
                      <button
                        key={k}
                        onClick={() => setLang(k)}
                        aria-pressed={lang === k}
                        aria-label={langLabels[k]}
                      >
                        <CircleCheck className={complete(textOf(item, k, base)) ? "done" : ""} />
                        <span>{langLabels[k]}</span>
                        <b>{k.toUpperCase()}</b>
                      </button>
                    ))}
                  </div>
                  <div className="pa-notice-options">
                    <label>
                      유형
                      <select
                        value={item.type}
                        onChange={(e) => update({ type: e.target.value as NoticeItem["type"] })}
                      >
                        {Object.entries(types).map(([v, l]) => (
                          <option key={v} value={v}>
                            {l}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      중요도
                      <select
                        value={item.severity}
                        onChange={(e) => update({ severity: e.target.value as NoticeItem["severity"] })}
                      >
                        {Object.entries(levels).map(([v, l]) => (
                          <option key={v} value={v}>
                            {l}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      게시 일시 · KST
                      <input
                        type="datetime-local"
                        value={kst(item.publishedAt)}
                        onChange={(e) =>
                          update({
                            publishedAt: e.target.value ? new Date(e.target.value + "+09:00").toISOString() : "",
                          })
                        }
                      />
                    </label>
                  </div>
                  <label>
                    제목
                    <input
                      maxLength={140}
                      value={current.title}
                      onChange={(e) => translate({ title: e.target.value })}
                    />
                  </label>
                  <label>
                    본문
                    <textarea
                      rows={3}
                      maxLength={900}
                      value={current.body}
                      onChange={(e) => translate({ body: e.target.value })}
                    />
                  </label>
                  <label>
                    주요 변경 사항 <small>한 줄에 한 항목씩 최대 8개</small>
                    <textarea
                      rows={3}
                      value={current.bullets.join("\n")}
                      onChange={(e) => translate({ bullets: e.target.value.split("\n") })}
                    />
                  </label>
                  <div className="pa-visibility">
                    <button
                      role="switch"
                      aria-checked={item.visible}
                      onClick={() => update({ visible: !item.visible })}
                    >
                      <i />
                      게시 후 플러그인에 표시
                    </button>
                    <strong>{finished} / {codes.length}개 언어 작성 완료</strong>
                  </div>
                  <details>
                    <summary>공지 ID와 링크 설정</summary>
                    <label>
                      공지 ID
                      <input maxLength={80} value={item.id} onChange={(e) => update({ id: e.target.value })} />
                    </label>
                    <label>
                      연결 주소
                      <input
                        type="url"
                        maxLength={500}
                        placeholder="https://"
                        value={item.url || ""}
                        onChange={(e) => update({ url: e.target.value })}
                      />
                    </label>
                    <label>
                      링크 문구
                      <input
                        maxLength={48}
                        value={item.cta || ""}
                        onChange={(e) => update({ cta: e.target.value })}
                      />
                    </label>
                  </details>
                  <button className="pa-delete" onClick={() => setConfirm("delete")}>
                    <Trash2 />
                    공지 삭제
                  </button>
                </>
              )}
            </section>
            {item && (
              <aside className="pa-panel pa-review">
                <h2>
                  플러그인 미리보기 <b>{lang.toUpperCase()}</b>
                </h2>
                <div className="pa-preview">
                  <PreviewHeader version={saved.version.latest} />
                  <b>{item.type.toUpperCase()}</b>
                  {!hasCopy(current) && lang !== base && <small> 기본 언어 표시</small>}
                  <h3>{current.title || item.title || "제목"}</h3>
                  <p>{current.body || item.body || "본문"}</p>
                  <ul>
                    {(current.bullets.length ? current.bullets : item.bullets).map((v, i) =>
                      v ? <li key={i}>{v}</li> : null,
                    )}
                  </ul>
                  {item.url && validUrl(item.url) && (
                    <a href={item.url} rel="noreferrer" target="_blank">
                      {item.cta || "자세히 보기"} <ArrowUpRight />
                    </a>
                  )}
                </div>
                <h3>언어별 작성 상태</h3>
                {codes.map((k) => {
                  const text = textOf(item, k, base),
                    ready = complete(text)
                  return (
                    <button key={k} onClick={() => setLang(k)} aria-pressed={lang === k}>
                      {langLabels[k]}
                      {k === base && <small>기본 언어</small>}
                      <span className={ready ? "done" : ""}>
                        {ready ? (
                          <>
                            <Check />
                            완료
                          </>
                        ) : hasCopy(text) ? (
                          "작성 중"
                        ) : (
                          "미작성"
                        )}
                      </span>
                    </button>
                  )
                })}
              </aside>
            )}
          </div>
          <p className="pa-notes">
            공지는 저장 시 바로 반영되며 게시 일시는 표시용입니다. 번역을 지원하지 않는 플러그인에는 기본 언어가
            표시됩니다.{" "}
            <a href={url} target="_blank" rel="noreferrer">
              공개 JSON ↗
            </a>
          </p>
        </>
      )}
      {confirm && (
        <Modal
          className="pa-modal pa-confirm"
          title={heading}
          dismiss={() => {
            if (!busy) setConfirm(null)
          }}
        >
          <h2>{heading}</h2>
          <p>{isVersion ? version.latest : item?.title || item?.id || "공지 목록 비우기"}</p>
          {isDelete ? (
            <p>공지 게시를 완료하면 공개 목록에서도 삭제됩니다.</p>
          ) : isVersion ? (
            <p>설정 화면의 안내만 바뀝니다. 플러그인 빌드는 배포되지 않습니다.</p>
          ) : (
            <>
              <dl>
                <div>
                  <dt>공개 대상</dt>
                  <dd>전체 사용자</dd>
                </div>
                <div>
                  <dt>공개 공지</dt>
                  <dd>
                    {items.filter((n) => n.visible).length}개 / 전체 {items.length}개
                  </dd>
                </div>
                <div>
                  <dt>기본 언어</dt>
                  <dd>{langLabels[base] || base}</dd>
                </div>
                {item && (
                  <div>
                    <dt>선택한 공지</dt>
                    <dd>
                      {finished}개 언어 · {item.visible ? "공개" : "숨김"}
                    </dd>
                  </div>
                )}
                {item && (
                  <div>
                    <dt>게시 일시</dt>
                    <dd>{display(item.publishedAt)}</dd>
                  </div>
                )}
              </dl>
              <p>
                {items.some((n) => n.visible)
                  ? "작성한 모든 공지 변경 사항을 저장합니다. 플러그인을 새로 고치거나 캐시가 만료되면 반영됩니다."
                  : "모든 공지가 사용자에게 보이지 않게 됩니다."}
              </p>
            </>
          )}
          <div className="pa-actions">
            <button className="pa-btn" disabled={busy} onClick={() => setConfirm(null)}>
              돌아가기
            </button>
            <button className="pa-btn dark" onClick={save} disabled={busy}>
              {busy ? "저장 중…" : action}
              {isDelete ? <Trash2 /> : <Send />}
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}

function validUrl(value: string) {
  try {
    return new URL(value).protocol === "https:"
  } catch {
    return false
  }
}
function PreviewHeader({ version }: { version: string }) {
  return (
    <header>
      <img src="/assets/piger-wordmark.svg" alt="PIGER" />v{version}
    </header>
  )
}
function VersionForm({
  version: v,
  change,
  cancel,
  submit,
  edited,
}: {
  version: NoticeVersionInfo
  change: (v: NoticeVersionInfo) => void
  cancel: () => void
  submit: () => void
  edited: boolean
}) {
  function field(key: keyof NoticeVersionInfo, label: string, maxLength = 32) {
    return (
      <label>
        {label}
        <input value={v[key]} maxLength={maxLength} onChange={(e) => change({ ...v, [key]: e.target.value })} />
      </label>
    )
  }
  return (
    <>
      <header className="pa-heading">
        <div>
          <h1>버전 관리</h1>
          <p>플러그인 설정 하단에 표시할 버전과 업데이트 안내를 관리합니다.</p>
        </div>
      </header>
      <div className="pa-edit">
        <section className="pa-panel pa-fields">
          <h2>
            버전 정보 <b>{v.channel}</b>
          </h2>
          <div className="pa-notice-options">
            {field("latest", "최신 버전")}
            {field("minimumSupported", "최소 지원 버전")}
          </div>
          {field("channel", "배포 채널", 24)}
          {field("communityUrl", "Figma Community 링크", 500)}
          <label>
            업데이트 안내
            <textarea
              rows={4}
              value={v.message}
              maxLength={220}
              onChange={(e) => change({ ...v, message: e.target.value })}
            />
          </label>
          <div className="pa-actions">
            <button className="pa-btn" onClick={cancel}>
              취소
            </button>
            <button className="pa-btn dark" disabled={!edited} onClick={submit}>
              버전 정보 저장 <Check />
            </button>
          </div>
        </section>
        <div>
          <aside className="pa-preview">
            <h2>플러그인 미리보기</h2>
            <PreviewHeader version={v.latest} />
            <h3>업데이트 안내</h3>
            <p>{v.message}</p>
            {validUrl(v.communityUrl) && (
              <a href={v.communityUrl} rel="noreferrer" target="_blank">
                업데이트하기 <ArrowUpRight />
              </a>
            )}
          </aside>
          <p className="pa-notes">
            <Info />이 설정은 플러그인 안의 안내만 바꿉니다. 실제 플러그인 배포는 Figma에서 진행하세요.
          </p>
        </div>
      </div>
    </>
  )
}

"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useFormStatus } from "react-dom"
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Info,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react"
import type { AdminUserListItem as Member } from "@/lib/auth"
import { languages } from "../_components/landing-copy"
import Modal from "../_components/Modal"
import { updateManualPlanAction } from "./actions"
import { ActivityRefresh, type ActivityState } from "./plugin-activity-panel"

export const plans: Record<string, string> = {
  free: "Free",
  basic: "Basic",
  pro: "Pro",
  basic_yearly: "Basic 연간",
  pro_yearly: "Pro 연간",
  admin: "Admin",
}
const rank: Record<string, number> = { free: 1, basic: 2, basic_yearly: 3, pro: 4, pro_yearly: 5, admin: 6 }
const statusLabels: Record<string, string> = {
  active: "활성",
  free: "무료",
  on_trial: "체험",
  trialing: "체험",
  past_due: "미납",
  payment_failed: "결제 실패",
  canceled: "해지",
  cancelled: "해지",
  paused: "일시 정지",
  refunded: "환불",
  chargeback: "결제 취소",
}
const localeLabels: Record<string, string> = { ...languages, unknown: "미확인" }
const statusRank: Record<string, number> = {
  active: 6,
  on_trial: 5,
  trialing: 5,
  past_due: 4,
  payment_failed: 4,
  paused: 3,
  canceled: 2,
  cancelled: 2,
  free: 1,
}
const date = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" })
const formatDate = (value: string) => date.format(new Date(value)).replaceAll("-", ".")
const periods = { lifetime: "누적", month: "이번 달", year: "올해", day: "오늘" }
const count = (n: number) => n.toLocaleString("ko-KR")
type Sort = "plan" | "planStatus" | "usage" | "createdAt"
function sortValue(m: Member, key: Sort) {
  if (key === "plan") return rank[m.plan] || 0
  if (key === "planStatus") return statusRank[m.planStatus] || 0
  if (key === "usage") return m.psdUsage.used
  return Date.parse(m.createdAt)
}
function Avatar({ member: m }: { member: Member }) {
  return (
    <span aria-hidden="true" className={"pa-avatar tone-" + (m.name.charCodeAt(0) % 6)}>
      {Array.from(m.name)[0]?.toUpperCase()}
    </span>
  )
}
function Status({ value }: { value: string }) {
  return (
    <span className="pa-status" data-value={value}>
      {statusLabels[value] || value}
    </span>
  )
}
function Usage({ member: m, full = false }: { member: Member; full?: boolean }) {
  const { used, limit, period } = m.psdUsage
  return (
    <div className="pa-usage">
      <div>
        {full ? <span>{periods[period]} PSD 변환</span> : <span className="pa-compact">PSD </span>}
        {limit === null ? count(used) + "회 · 무제한" : count(used) + " / " + count(limit)}
      </div>
      {limit !== null && (
        <progress
          aria-label={periods[period] + " PSD 변환"}
          value={Math.min(used, limit)}
          max={limit}
          className={used >= limit * 0.8 ? "near-limit" : ""}
        />
      )}
    </div>
  )
}
function SubmitPlan({ label }: { label: string }) {
  const { pending } = useFormStatus()
  return (
    <button type="submit" className="pa-btn dark" disabled={pending}>
      {pending ? "적용 중…" : label + " 적용"} <Check />
    </button>
  )
}
function MemberPane({
  member: m,
  initialPlan,
  close,
}: {
  member: Member
  initialPlan: string
  close: () => void
}) {
  const [plan, setPlan] = useState(Object.hasOwn(plans, initialPlan) ? initialPlan : m.plan)
  const [confirm, setConfirm] = useState(false)
  const [copied, setCopied] = useState(false)
  const dismiss = () => (confirm ? setConfirm(false) : close())
  return (
    <Modal
      title={confirm ? "플랜 변경 확인" : "회원 상세"}
      className={"pa-modal " + (confirm ? "pa-confirm" : "pa-drawer")}
      dismiss={dismiss}
    >
      {confirm ? (
        <form action={updateManualPlanAction}>
          <input type="hidden" name="email" value={m.email} />
          <input type="hidden" name="plan" value={plan} />
          <input type="hidden" name="memberId" value={m.id} />
          <input type="hidden" name="previousPlan" value={m.plan} />
          <h2>플랜을 변경할까요?</h2>
          <p>
            {m.name}　·　{m.email}
          </p>
          <div className="pa-compare">
            <strong>{plans[m.plan] || m.plan}</strong>
            <ArrowRight />
            <b>{plans[plan]}</b>
          </div>
          <h3>수동 적용 시 주의사항</h3>
          <p>
            기존 결제 연동과 플랜 변경 예약이 초기화됩니다.
            <br />
            외부 구독 상태는 결제 서비스에서 확인하세요.
          </p>
          {plan === "admin" && (
            <p className="pa-warning">이 계정에 회원 관리 및 전체 공지 게시 권한을 부여합니다.</p>
          )}
          <div className="pa-actions">
            <button type="button" className="pa-btn" onClick={dismiss}>
              돌아가기
            </button>
            <SubmitPlan label={plans[plan]} />
          </div>
        </form>
      ) : (
        <>
          <header>
            <h2>회원 상세</h2>
            <button onClick={close} aria-label="닫기">
              <X />
            </button>
          </header>
          <div className="pa-pane-body">
            <div className="pa-identity">
              <Avatar member={m} />
              <div>
                <strong>{m.name}</strong>
                {m.email}
              </div>
              <button
                aria-label="이메일 복사"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(m.email)
                    setCopied(true)
                  } catch {
                    window.prompt("이메일 복사", m.email)
                  }
                }}
              >
                {copied ? <Check /> : <Copy />}
              </button>
            </div>
            <dl>
              {[
                ["언어", localeLabels[m.locale || "unknown"]],
                ["가입일", formatDate(m.createdAt)],
                ["로그인 방식", m.provider === "google" ? "Google" : m.provider],
                ["활성 세션 / 토큰", m.activeSessions + " / " + m.activePluginTokens],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <section className="pa-current">
              <h3>현재 플랜</h3>
              <div>
                <strong>{plans[m.plan] || m.plan}</strong>
                <Status value={m.planStatus} />
              </div>
              <Usage member={m} full />
            </section>
            <fieldset>
              <legend>변경할 플랜</legend>
              <div>
                {Object.entries(plans).map(([id, name]) => (
                  <button key={id} aria-pressed={id === plan} onClick={() => setPlan(id)}>
                    {id === plan && <Check />}
                    {name}
                  </button>
                ))}
              </div>
            </fieldset>
            <p>같은 이메일의 Google 로그인에도 적용됩니다.</p>
            <p className="pa-warning">
              <Info />
              수동 적용 시 기존 결제 연동이 해제됩니다.
            </p>
          </div>
          <div className="pa-actions">
            <button className="pa-btn" onClick={close}>
              취소
            </button>
            <button className="pa-btn dark" disabled={m.plan === plan} onClick={() => setConfirm(true)}>
              변경 내용 확인 <ArrowRight />
            </button>
          </div>
        </>
      )}
    </Modal>
  )
}

const pageSize = 6
type Props = {
  members: Member[]
  activity: ActivityState
  showActivity: () => void
  initialEmail: string
  initialPlan: string
}
export default function MemberListClient({ members, activity, initialEmail, initialPlan, showActivity }: Props) {
  const [query, setQuery] = useState("")
  const [lang, setLang] = useState("")
  const [plan, setPlan] = useState("")
  const [status, setStatus] = useState("")
  const [filterOpen, setFilterOpen] = useState(false)
  const [sort, setSort] = useState<Sort>("createdAt")
  const [desc, setDesc] = useState(true)
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(initialEmail)
  useEffect(() => setSelected(initialEmail), [initialEmail, members])
  const input = useRef<HTMLInputElement>(null)
  const current = members.find((m) => m.email === selected)
  const paid = members.filter((m) => /^(basic|pro)/.test(m.plan)).length
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return members
      .filter(
        (m) =>
          (!q || (m.name + " " + m.email).toLowerCase().includes(q)) &&
          (!lang || (m.locale || "unknown") === lang) &&
          (!plan || m.plan === plan) &&
          (!status || m.planStatus === status),
      )
      .sort(
        (a, b) => (sortValue(a, sort) - sortValue(b, sort)) * (desc ? -1 : 1) || a.email.localeCompare(b.email),
      )
  }, [members, query, lang, plan, status, sort, desc])
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const index = Math.min(page, pages)
  const first = (index - 1) * pageSize
  const list = filtered.slice(first, first + pageSize)
  const clear = () => {
    setQuery("")
    setLang("")
    setPlan("")
    setStatus("")
    setPage(1)
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !current &&
        input.current?.offsetWidth &&
        e.target !== input.current
      ) {
        e.preventDefault()
        input.current.focus()
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [current])
  const column = (key: Sort, label: string) => {
    const selected = sort === key
    const Icon = selected ? (desc ? ArrowDown : ArrowUp) : ArrowUpDown
    return (
      <th aria-sort={selected ? (desc ? "descending" : "ascending") : "none"}>
        <button
          onClick={() => {
            setDesc(selected ? !desc : true)
            setSort(key)
            setPage(1)
          }}
        >
          {label}
          <Icon />
        </button>
      </th>
    )
  }
  const controls = (
    <>
      {(
        [
          ["모든 언어", lang, setLang, Object.entries(localeLabels)],
          ["모든 플랜", plan, setPlan, Object.entries(plans)],
          [
            "결제 상태",
            status,
            setStatus,
            [...new Set(members.map((m) => m.planStatus))].map((v) => [v, statusLabels[v] || v]),
          ],
        ] as const
      ).map(([label, value, change, options]) => (
        <select
          key={label}
          value={value}
          aria-label={label}
          onChange={(e) => {
            change(e.target.value)
            setPage(1)
          }}
        >
          <option value="">{label}</option>
          {options.map(([v, s]) => (
            <option key={v} value={v}>
              {s}
            </option>
          ))}
        </select>
      ))}
    </>
  )
  const begin = Math.min(Math.max(2, index - 1), Math.max(2, pages - 3))
  const pagination = Array.from({ length: pages }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === pages || (n >= begin && n < begin + 3),
  )
  return (
    <>
      <header className="pa-heading">
        <h1>
          회원 관리 <span className="pa-compact">{count(filtered.length)}명</span>
        </h1>
        <ActivityRefresh {...activity} />
      </header>
      <div className="pa-metrics">
        <div>
          <span>전체 회원</span>
          <strong>{count(members.length)}</strong> 명
        </div>
        <div>
          <span>유료 회원</span>
          <strong>{count(paid)}</strong> 명{" "}
          <b>{members.length ? ((paid * 100) / members.length).toFixed(1) : 0}%</b>
        </div>
        <button onClick={showActivity}>
          <img src="/assets/piger/coil.webp" alt="" />
          <span>
            최근 1시간 활동
            <ArrowUpRight />
          </span>
          <strong>{count(activity.activity.lastHour)}</strong> 명
        </button>
      </div>
      <section className="pa-panel pa-members">
        <div className="pa-tools">
          <div className="pa-search">
            <Search />
            <input
              ref={input}
              placeholder="이메일 또는 이름으로 검색"
              aria-label="회원 검색"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setPage(1)
              }}
            />
            {query ? (
              <button
                aria-label="검색어 삭제"
                onClick={() => {
                  setQuery("")
                  setPage(1)
                }}
              >
                <X />
              </button>
            ) : (
              <kbd>/</kbd>
            )}
          </div>
          <button
            className="pa-btn pa-compact"
            aria-expanded={filterOpen}
            aria-label={filterOpen ? "필터 닫기" : "필터 열기"}
            onClick={() => setFilterOpen(!filterOpen)}
          >
            <SlidersHorizontal />
          </button>
          <div className={"pa-filters " + (filterOpen ? "show" : "")}>
            {controls}
            <select
              className="pa-compact"
              aria-label="정렬 기준"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as Sort)
                setPage(1)
              }}
            >
              <option value="createdAt">가입일</option>
              <option value="usage">PSD 사용량</option>
              <option value="plan">플랜</option>
              <option value="planStatus">결제 상태</option>
            </select>
            <button
              className="pa-btn pa-compact"
              onClick={() => {
                setDesc(!desc)
                setPage(1)
              }}
            >
              {desc ? "내림차순" : "오름차순"}
            </button>
          </div>
        </div>
        {(lang || plan || status || query) && (
          <div className="pa-applied">
            {[localeLabels[lang], plans[plan], statusLabels[status] || status].filter(Boolean).join(" · ")}　
            {count(filtered.length)}명
            <button onClick={clear}>
              필터 초기화 <X />
            </button>
          </div>
        )}
        <table>
          <thead>
            <tr>
              <th>계정</th>
              <th>언어</th>
              {column("plan", "플랜")}
              {column("planStatus", "결제 상태")}
              {column("usage", "PSD 사용량")}
              <th>세션 / 토큰</th>
              {column("createdAt", "가입일")}
              <th aria-label="상세" />
            </tr>
          </thead>
          <tbody>
            {list.map((m) => (
              <tr key={m.id} onClick={() => setSelected(m.email)}>
                <td>
                  <button className="pa-who" aria-label={m.email + " 회원 상세"}>
                    <Avatar member={m} />
                    <span>
                      <strong>{m.name}</strong>
                      {m.email}
                    </span>
                  </button>
                </td>
                <td>{m.locale?.toUpperCase() || "미확인"}</td>
                <td>{plans[m.plan] || m.plan}</td>
                <td>
                  <Status value={m.planStatus} />
                </td>
                <td>
                  <Usage member={m} />
                </td>
                <td>
                  {m.activeSessions} / {m.activePluginTokens}
                </td>
                <td>{formatDate(m.createdAt)}</td>
                <td>
                  <ChevronRight />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && (
          <div className="pa-empty">
            {members.length ? "검색 결과가 없습니다." : "아직 가입된 회원이 없습니다."}
          </div>
        )}
        {list.length > 0 && (
          <div className="pa-pages">
            <span>
              전체 {count(filtered.length)}명 중 {first + 1}–{first + list.length}
            </span>
            <nav aria-label="회원 페이지">
              <button disabled={index <= 1} onClick={() => setPage(index - 1)} aria-label="이전 페이지">
                <ChevronLeft />
              </button>
              {pagination.map((n, i) => (
                <span key={n}>
                  {n - pagination[i - 1] > 1 ? "…" : ""}
                  <button onClick={() => setPage(n)} aria-current={n === index ? "page" : undefined}>
                    {n}
                  </button>
                </span>
              ))}
              <button disabled={index === pages} onClick={() => setPage(index + 1)} aria-label="다음 페이지">
                <ChevronRight />
              </button>
            </nav>
          </div>
        )}
      </section>
      {current && (
        <MemberPane
          key={current.id}
          member={current}
          initialPlan={selected === initialEmail ? initialPlan : ""}
          close={() => setSelected("")}
        />
      )}
    </>
  )
}

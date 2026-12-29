"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { RefreshCw, Info } from "lucide-react"
import { languages } from "../_components/landing-copy"
import type { RecentPluginActivity } from "@/lib/auth"

const numberFormat = new Intl.NumberFormat("ko-KR")
const timestampFormat = new Intl.DateTimeFormat("ko-KR", {
  dateStyle: "medium",
  timeStyle: "medium",
  timeZone: "Asia/Seoul",
})

const refreshIntervalMs = 60 * 60_000
const refreshTimeoutMs = 10_000
const refreshError = "활동 집계를 새로 고치지 못했습니다. 다시 시도해 주세요."

export function useActivity(initialActivity: RecentPluginActivity) {
  const [activity, setActivity] = useState(initialActivity)
  const [error, setError] = useState("")
  const [isRefreshing, setIsRefreshing] = useState(false)
  const activeRequest = useRef<AbortController | null>(null)
  const nextRefreshAt = useRef(Date.now() + refreshIntervalMs)

  const refresh = useCallback(async () => {
    if (activeRequest.current) {
      return
    }

    const controller = new AbortController()
    activeRequest.current = controller
    nextRefreshAt.current = Date.now() + refreshIntervalMs
    setIsRefreshing(true)
    const timeout = window.setTimeout(() => controller.abort(), refreshTimeoutMs)

    try {
      const response = await fetch("/api/admin/plugin-activity", {
        cache: "no-store",
        signal: controller.signal,
      })

      if (activeRequest.current !== controller) {
        return
      }

      if (!response.ok) {
        setError(
          response.status === 401 || response.status === 403
            ? "관리자 로그인 상태를 확인해 주세요."
            : refreshError,
        )
        return
      }

      const updatedActivity: RecentPluginActivity = await response.json()
      if (activeRequest.current === controller) {
        setActivity(updatedActivity)
        setError("")
      }
    } catch {
      if (activeRequest.current === controller) {
        setError(refreshError)
      }
    } finally {
      window.clearTimeout(timeout)
      if (activeRequest.current === controller) {
        activeRequest.current = null
        setIsRefreshing(false)
      }
    }
  }, [])

  useEffect(() => {
    let timer = 0
    const refreshWhenVisible = () => {
      window.clearTimeout(timer)
      if (document.hidden) {
        return
      }

      const remainingMs = nextRefreshAt.current - Date.now()
      if (remainingMs <= 0) {
        void refresh()
      }
      timer = window.setTimeout(refreshWhenVisible, remainingMs > 0 ? remainingMs : refreshIntervalMs)
    }

    refreshWhenVisible()
    document.addEventListener("visibilitychange", refreshWhenVisible)

    return () => {
      window.clearTimeout(timer)
      document.removeEventListener("visibilitychange", refreshWhenVisible)
      const controller = activeRequest.current
      controller?.abort()
      activeRequest.current = null
    }
  }, [refresh])
  return { activity, error, isRefreshing, refresh }
}

export type ActivityState = ReturnType<typeof useActivity>

export function ActivityRefresh({ activity, refresh, isRefreshing }: ActivityState) {
  return (
    <div className="pa-refresh">
      <time dateTime={activity.measuredAt}>{timestampFormat.format(new Date(activity.measuredAt))} KST</time>
      <button
        aria-label="활동 새로고침"
        title="활동 새로고침"
        disabled={isRefreshing}
        onClick={refresh}
        className="pa-btn"
      >
        <RefreshCw className={isRefreshing ? "animate-spin" : ""} />
      </button>
    </div>
  )
}

const hourFormat = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", hourCycle: "h23", hour: "2-digit" })
const labels: Record<string, string> = {
  ...languages,
  ko: "한국어",
  en: "영어",
  ja: "일본어",
  es: "스페인어",
  "pt-br": "포르투갈어 (브라질)",
  "zh-cn": "중국어 (간체)",
}

export function ActivityPanel(state: ActivityState) {
  const { activity: a } = state
  const [range, setRange] = useState(24)
  const hours = a.hours.slice(-range)
  const max = Math.max(4, ...hours.map((h) => h.count ?? 0))
  const top = Math.ceil(max / 4) * 4
  const firstTracked = hours.some((h) => h.count === null)
  return (
    <>
      <header className="pa-heading">
        <div>
          <h1>플러그인 활동</h1>
          <p>서버에 요청을 보낸 계정을 시간대별로 중복 없이 집계합니다.</p>
        </div>
        <div>
          <select value={range} onChange={(e) => setRange(Number(e.target.value))} aria-label="집계 기간">
            {[6, 12, 24].map((n) => (
              <option key={n} value={n}>
                지난 {n}시간
              </option>
            ))}
          </select>
          <ActivityRefresh {...state} />
        </div>
      </header>
      <section className="pa-chart">
        <div>
          <h2>최근 1시간 활동 계정</h2>
          <strong>{numberFormat.format(a.lastHour)}명</strong>
          <span>최근 5분　{a.lastFiveMinutes}명</span>
          <time>{timestampFormat.format(new Date(a.measuredAt))} KST</time>
        </div>
        <div className="pa-bars" aria-label="시간대별 활동 계정 수">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{ bottom: i * 25 + "%" }}>
              <span>{(top * i) / 4}</span>
            </div>
          ))}
          {hours.map(({ start, count }, i) => {
            const hour = hourFormat.format(start)
            const title = hour + " · " + (count === null ? "수집 전" : count + "명")
            return (
              <div key={start} className="pa-bar-column" aria-label={title} tabIndex={0}>
                <span>{title}</span>
                <i
                  data-missing={count === null}
                  style={{ height: count === null ? "100%" : (count / top) * 100 + "%" }}
                />
                {(i % Math.ceil(range / 5) === 0 || i === hours.length - 1) && <small>{hour}</small>}
              </div>
            )
          })}
        </div>
      </section>
      <section className="pa-panel pa-language">
        <h2>
          언어별 활동 <span>최근 1시간</span>
        </h2>
        <div className="pa-language-row">
          <span>언어</span>
          <span>가입 계정</span>
          <span>활동 계정</span>
          <span>활동 계정 비중</span>
        </div>
        {a.languages.map(({ locale, total, active }, i) => {
          const ratio = a.lastHour ? (active * 100) / a.lastHour : 0
          return (
            <div className="pa-language-row" key={locale || "unknown"}>
              <span>
                <b>{locale?.toUpperCase() || "—"}</b>
                {locale ? labels[locale] || locale : "미확인"}
              </span>
              <span>{numberFormat.format(total)}명</span>
              <span>{active}명</span>
              <span>
                <i>
                  <i
                    style={{
                      width: ratio + "%",
                      background: ["#453b9d", "#7665e8", "#ad9df9", "#e7a6c5", "#e29158", "#989a95"][i % 6],
                    }}
                  />
                </i>
                {ratio.toFixed(1)}%
              </span>
            </div>
          )
        })}
        {!a.languages.length && <p className="pa-empty">아직 가입된 회원이 없습니다.</p>}
      </section>
      <p className="pa-notes">
        <Info />
        열어 둔 플러그인의 자동 갱신 요청을 포함합니다. 언어는 웹사이트에서 마지막으로 사용한 언어이며 접속 국가와
        다를 수 있습니다.
      </p>
      <p className="pa-notes">
        한국 시간 기준 시간대별 집계입니다. 마지막 막대는 현재 진행 중인 시간대입니다.{" "}
        {firstTracked ? "빗금 영역은 수집 시작 전입니다." : ""} 한 시간마다 갱신됩니다.
      </p>
    </>
  )
}

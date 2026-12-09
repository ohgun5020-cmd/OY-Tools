"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import type { RecentPluginActivity } from "@/lib/auth"

const numberFormat = new Intl.NumberFormat("ko-KR")
const timestampFormat = new Intl.DateTimeFormat("ko-KR", {
  dateStyle: "medium",
  timeStyle: "medium",
  timeZone: "Asia/Seoul",
})

const refreshIntervalMs = 60_000
const refreshTimeoutMs = 10_000
const refreshError = "활동 집계를 새로 고치지 못했습니다. 다시 시도해 주세요."

export default function PluginActivityPanel({ initialActivity }: { initialActivity: RecentPluginActivity }) {
  const [activity, setActivity] = useState(initialActivity)
  const [error, setError] = useState("")
  const [isRefreshing, setIsRefreshing] = useState(false)
  const activeRequest = useRef<AbortController | null>(null)

  const refresh = useCallback(async () => {
    if (activeRequest.current) {
      return
    }

    const controller = new AbortController()
    activeRequest.current = controller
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
        setError(response.status === 401 || response.status === 403 ? "관리자 로그인 상태를 확인해 주세요." : refreshError)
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
    const refreshWhenVisible = () => {
      if (!document.hidden) {
        void refresh()
      }
    }

    const interval = window.setInterval(refreshWhenVisible, refreshIntervalMs)
    document.addEventListener("visibilitychange", refreshWhenVisible)

    return () => {
      window.clearInterval(interval)
      document.removeEventListener("visibilitychange", refreshWhenVisible)
      const controller = activeRequest.current
      activeRequest.current = null
      controller?.abort()
    }
  }, [refresh])

  return (
    <section
      aria-labelledby="plugin-activity-heading"
      className="mt-6 rounded-3xl bg-white p-7 shadow-[0_18px_44px_rgba(15,24,42,0.06)] ring-1 ring-[#e7ecf3]"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 id="plugin-activity-heading" className="text-[28px] font-black leading-tight">
            플러그인 최근 활동
          </h2>
          <p className="mt-2 text-sm font-bold leading-6 text-[#60656b]">
            서버에 요청을 보낸 로그인 계정을 중복 없이 집계합니다.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refresh()}
          disabled={isRefreshing}
          className="w-fit rounded-xl border border-[#dfe6ef] px-4 py-2.5 text-sm font-black text-[#005bff] transition hover:bg-[#f3f7ff] disabled:opacity-50"
        >
          {isRefreshing ? "갱신 중…" : "새로고침"}
        </button>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-[#f3f7ff] px-4 py-4 ring-1 ring-[#e2ebfb] sm:px-5">
          <dt className="text-sm font-bold text-[#1d4f99]">최근 5분</dt>
          <dd className="mt-1 text-3xl font-black tabular-nums text-[#005bff]">
            {numberFormat.format(activity.lastFiveMinutes)} <span className="text-sm font-bold">계정</span>
          </dd>
        </div>
        <div className="rounded-2xl bg-[#f6f8fb] px-4 py-4 ring-1 ring-[#e7ecf3] sm:px-5">
          <dt className="text-sm font-bold text-[#60656b]">최근 1시간</dt>
          <dd className="mt-1 text-3xl font-black tabular-nums">
            {numberFormat.format(activity.lastHour)} <span className="text-sm font-bold">계정</span>
          </dd>
        </div>
      </dl>

      <div className="mt-4 space-y-1 text-xs font-medium leading-5 text-[#60656b]">
        <p>
          집계 시각 <time dateTime={activity.measuredAt}>{timestampFormat.format(new Date(activity.measuredAt))}</time>{" "}
          (한국 시간) · 1분마다 갱신
        </p>
        <p>켜둔 플러그인의 계정 정보 자동 갱신 요청도 집계에 포함됩니다.</p>
      </div>
      {error ? <p className="mt-2 text-sm font-bold text-[#b42b2b]" role="status">{error}</p> : null}
    </section>
  )
}

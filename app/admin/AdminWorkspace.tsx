"use client"

import { useEffect, useState } from "react"
import {
  Activity,
  ArrowUpRight,
  CheckCircle,
  ChevronRight,
  CircleAlert,
  Megaphone,
  Package,
  Users,
  X,
} from "lucide-react"
import type { AdminUserListItem, RecentPluginActivity } from "@/lib/auth"
import MemberListClient, { plans } from "./MemberListClient"
import NoticeAdminClient from "./NoticeAdminClient"
import { ActivityPanel, useActivity } from "./plugin-activity-panel"

const tabs = [
  { id: "members", label: "회원 관리", short: "회원", icon: Users },
  { id: "activity", label: "플러그인 활동", short: "활동", icon: Activity },
  { id: "notices", label: "공지 관리", short: "공지", icon: Megaphone },
  { id: "version", label: "버전 관리", short: "버전", icon: Package },
]
type Props = {
  name: string
  members: AdminUserListItem[]
  initialActivity: RecentPluginActivity
  initial: { email: string; plan: string; error: string; ok: string; tab: string }
}

const messages: Record<string, string> = {
  email: "이메일을 확인해 주세요.",
  plan: "적용할 플랜을 다시 선택해 주세요.",
  "not-found": "해당 계정을 찾지 못했습니다.",
  changed: "회원의 기존 플랜이 변경됐습니다. 현재 플랜을 다시 확인해 주세요.",
}

export default function AdminWorkspace({ name, members, initialActivity, initial }: Props) {
  const [tab, setTab] = useState(tabs.find((t) => t.id === initial.tab) || tabs[0])
  const [noticeLoaded, setNoticeLoaded] = useState(["notices", "version"].includes(tab.id))
  const [toast, setToast] = useState("")
  const activity = useActivity(initialActivity)
  const editor = tab.id === "notices" || tab.id === "version"
  useEffect(() => {
    if (initial.ok || initial.error) {
      setToast(
        initial.error
          ? messages[initial.error] || "변경하지 못했습니다."
          : initial.email + " 계정에 " + (plans[initial.plan] || initial.plan) + " 플랜을 적용했어요.",
      )
      window.history.replaceState(null, "", "/admin")
    }
  }, [initial])
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(""), 5500)
    return () => clearTimeout(id)
  }, [toast])
  const choose = (id: string) => {
    const next = tabs.find((t) => t.id === id)!
    if (id === "notices" || id === "version") setNoticeLoaded(true)
    setTab(next)
    window.history.replaceState(null, "", id === "members" ? "/admin" : "/admin?tab=" + id)
    window.scrollTo({ top: 0, behavior: "instant" })
  }
  const logo = (
    <a className="pa-logo" href="/" aria-label="PIGER 홈">
      <img src="/assets/piger-wordmark.svg" alt="PIGER" />
      <span>ADMIN</span>
    </a>
  )
  return (
    <main className="pa" lang="ko">
      <aside className="pa-side">
        {logo}
        <nav aria-label="관리자 메뉴">
          {tabs.map(({ id, label, short, icon: Icon }, i) => (
            <div key={id}>
              {i % 2 === 0 && <small>{i === 0 ? "운영" : "플러그인"}</small>}
              <button
                aria-current={tab.id === id ? "page" : undefined}
                aria-label={label}
                onClick={() => choose(id)}
              >
                <Icon />
                <span>{label}</span>
                <b>{short}</b>
              </button>
            </div>
          ))}
        </nav>
        <a href="/dashboard" className="pa-account">
          <i>{name[0]}</i>
          <span>
            <strong>{name}</strong>관리자
          </span>
          <ArrowUpRight />
        </a>
      </aside>
      <div className="pa-body">
        <header className="pa-bar">
          {logo}
          <span>
            관리자 <ChevronRight /> <strong>{tab.label}</strong>
          </span>
          <a href="/dashboard">
            대시보드
            <ArrowUpRight />
          </a>
        </header>
        <div className="pa-wrap">
          {activity.error && (
            <p className="pa-warning" role="alert">
              {activity.error}
            </p>
          )}
          <div hidden={tab.id !== "members"}>
            <MemberListClient
              members={members}
              activity={activity}
              showActivity={() => choose("activity")}
              initialEmail={initial.ok || initial.error ? "" : initial.email}
              initialPlan={initial.plan}
            />
          </div>
          {tab.id === "activity" && <ActivityPanel {...activity} />}
          {noticeLoaded && (
            <div hidden={!editor}>
              <NoticeAdminClient versionOnly={tab.id === "version"} notify={setToast} />
            </div>
          )}
        </div>
      </div>
      {toast && (
        <div className="pa-toast" role="status">
          {initial.error ? <CircleAlert /> : <CheckCircle />}
          {toast}
          <button onClick={() => setToast("")} aria-label="닫기">
            <X />
          </button>
        </div>
      )}
    </main>
  )
}

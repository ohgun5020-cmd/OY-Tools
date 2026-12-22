import { notFound, redirect } from "next/navigation"
import { isAdminUser } from "@/lib/admin"
import { getCurrentUser, getRecentPluginActivity, listUsersForAdmin } from "@/lib/auth"
import AdminWorkspace from "./AdminWorkspace"
import "./admin.css"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const user = await getCurrentUser()
  if (!user) redirect("/login")
  if (!isAdminUser(user)) notFound()
  const params = await searchParams
  const param = (key: string) => String(params[key] || "")
  return (
    <AdminWorkspace
      name={user.name}
      members={listUsersForAdmin()}
      initialActivity={getRecentPluginActivity()}
      initial={{
        email: param("email"),
        plan: param("plan"),
        error: param("error"),
        ok: param("ok"),
        tab: param("tab"),
      }}
    />
  )
}

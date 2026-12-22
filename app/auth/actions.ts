"use server"

import { redirect } from "next/navigation"
import { accountReturnPath } from "@/lib/account-routes"
import {
  authenticateEmailUser,
  createEmailUser,
  createSessionCookie,
  deleteCurrentSession,
  isAuthInputError,
  type AuthIssue,
} from "@/lib/auth"

export type AuthFormState = {
  issue?: AuthIssue
  fields?: string[]
}

async function submit(mode: "login" | "signup", formData: FormData): Promise<AuthFormState> {
  const email = String(formData.get("email") || "")
  const password = String(formData.get("password") || "")
  try {
    const userId =
      mode === "signup"
        ? createEmailUser({ name: String(formData.get("name") || ""), email, password, plan: "free" })
        : authenticateEmailUser({ email, password })
    await createSessionCookie(userId, mode === "signup" || formData.get("remember") === "yes")
  } catch (error) {
    if (!isAuthInputError(error)) throw error
    return { issue: error.issue, fields: Object.keys(error.fieldErrors || {}) }
  }
  redirect(accountReturnPath(formData.get("next")) || "/")
}

export async function signupAction(_prevState: AuthFormState, formData: FormData) {
  return submit("signup", formData)
}

export async function loginAction(_prevState: AuthFormState, formData: FormData) {
  return submit("login", formData)
}

export async function logoutAction() {
  await deleteCurrentSession()
  redirect("/")
}

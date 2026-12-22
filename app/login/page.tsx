import { AuthScreen, authMetadata, type AuthParams } from "../_components/AuthScreen"

export async function generateMetadata() {
  return authMetadata("login")
}

export default async function LoginPage({ searchParams }: AuthParams) {
  return <AuthScreen mode="login" searchParams={searchParams} />
}

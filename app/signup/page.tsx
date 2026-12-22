import { AuthScreen, authMetadata, type AuthParams } from "../_components/AuthScreen"

export async function generateMetadata() {
  return authMetadata("signup")
}

export default async function SignupPage({ searchParams }: AuthParams) {
  return <AuthScreen mode="signup" searchParams={searchParams} />
}

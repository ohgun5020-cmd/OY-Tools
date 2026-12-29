import { PolicyPage, policyMetadata } from "../_components/PolicyPage"

export function generateMetadata() {
  return policyMetadata("privacy")
}

export default function PrivacyPage() {
  return <PolicyPage slug="privacy" />
}

import { PolicyPage, policyMetadata } from "../_components/PolicyPage"

export function generateMetadata() {
  return policyMetadata("terms")
}

export default function TermsPage() {
  return <PolicyPage slug="terms" />
}

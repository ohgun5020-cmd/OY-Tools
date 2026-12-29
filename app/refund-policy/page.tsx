import { PolicyPage, policyMetadata } from "../_components/PolicyPage"

export function generateMetadata() {
  return policyMetadata("refund-policy")
}

export default function RefundPolicyPage() {
  return <PolicyPage slug="refund-policy" />
}

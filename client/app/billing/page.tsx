import { ModulePage } from "@/components/module-page";
import { BillingPage } from "@/components/billing/billing-page";

export default function BillingRoute() {
  return <ModulePage title="Billing records" eyebrow="Manual UGX ledger" description="Record charges and manual payments for finance review." icon="activity"><BillingPage /></ModulePage>;
}

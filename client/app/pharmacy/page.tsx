import { ModulePage } from "@/components/module-page";
import { PharmacyPage } from "@/components/pharmacy/pharmacy-page";

export default function PharmacyRoute() {
  return <ModulePage title="Medication history" eyebrow="Reconciliation" description="Record patient-reported and clinician-reconciled medication history." icon="clipboard"><PharmacyPage /></ModulePage>;
}

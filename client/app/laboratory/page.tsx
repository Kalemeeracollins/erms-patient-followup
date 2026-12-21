import { ModulePage } from "@/components/module-page";
import { LaboratoryPage } from "@/components/laboratory/laboratory-page";

export default function LaboratoryRoute() {
  return <ModulePage title="Laboratory" eyebrow="Orders and results" description="Track test orders and clinician-reviewed results." icon="activity"><LaboratoryPage /></ModulePage>;
}

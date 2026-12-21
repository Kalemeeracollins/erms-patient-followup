import { ModulePage } from "@/components/module-page";
import { PatientsPage } from "@/components/patients/patients-page";

export default function PatientsRoute() {
  return <ModulePage title="Patients" eyebrow="Care records" description="Register and review patient records for the care team." icon="patients"><PatientsPage /></ModulePage>;
}

import { ModulePage } from "@/components/module-page";
import { PatientsPage } from "@/components/patients/patients-page";

export default function PatientsRoute() {
  return <ModulePage title="Patients" eyebrow="Care records" description="Find, review, and coordinate patient care records." icon="patients" actionHref="/patients"><PatientsPage /></ModulePage>;
}

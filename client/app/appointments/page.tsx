import { ModulePage } from "@/components/module-page";
import { AppointmentsPage } from "@/components/appointments/appointments-page";

export default function AppointmentsRoute() {
  return <ModulePage title="Appointments" eyebrow="Daily schedule" description="Coordinate visits and follow-up appointments across the care team." icon="calendar"><AppointmentsPage /></ModulePage>;
}

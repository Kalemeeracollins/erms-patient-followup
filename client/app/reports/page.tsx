import { ModulePage } from "@/components/module-page";
import { ReportsPage } from "@/components/reports/reports-page";

export default function ReportsRoute() {
  return <ModulePage title="Reports" eyebrow="Service performance" description="Review monthly follow-up outcomes." icon="activity"><ReportsPage /></ModulePage>;
}

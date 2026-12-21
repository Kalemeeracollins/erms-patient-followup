import { ModulePage } from "@/components/module-page";
import { VisitsPage } from "@/components/visits/visits-page";

export default function VisitsRoute() {
  return <ModulePage title="Patient visits" eyebrow="Clinical workflow" description="Record patient encounters and review signed, amendment-linked clinical notes." icon="clipboard" actionHref="/visits/new" actionLabel="Record patient visit"><VisitsPage /></ModulePage>;
}

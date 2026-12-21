import { ModulePage } from "@/components/module-page";
import { NewVisitPage } from "@/components/visits/new-visit-page";

export default function NewVisitRoute() {
  return (
    <ModulePage
      title="Record patient visit"
      eyebrow="Clinical workflow"
      description="Document the encounter, treatment or procedure, and any required follow-up."
      icon="clipboard"
    >
      <NewVisitPage />
    </ModulePage>
  );
}

import { ModulePage } from "@/components/module-page";
import { FollowUpsTable } from "@/components/followups/followups-table";

export default function FollowUpsRoute() {
  return <ModulePage title="Follow-ups" eyebrow="Care coordination" description="Track every next step in a patient’s care plan." icon="clipboard" actionHref="/follow-ups"><FollowUpsTable /></ModulePage>;
}

import { ModulePage } from "@/components/module-page";

export default function TeamRoute() {
  return <ModulePage title="Care team" eyebrow="Administration" description="Manage hospital users, roles, and access to the care workspace." icon="users" actionHref="/team" />;
}

import { ModulePage } from "@/components/module-page";
import { AuditPage } from "@/components/audit/audit-page";

export default function AuditLogsRoute() {
  return <ModulePage title="Audit logs" eyebrow="Accountability" description="Review important system actions and protected record activity." icon="activity"><AuditPage /></ModulePage>;
}

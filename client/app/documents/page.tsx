import { DocumentsPage } from "@/components/documents/documents-page";
import { ModulePage } from "@/components/module-page";

export default function DocumentsRoute() {
  return <ModulePage title="Patient documents" eyebrow="Records" description="View and manage patient attachments." icon="file"><DocumentsPage /></ModulePage>;
}

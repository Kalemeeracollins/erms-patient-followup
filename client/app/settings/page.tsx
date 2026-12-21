import { AppShell } from "@/components/app-shell";
import { ModulePage } from "@/components/module-page";
import { SettingsPage } from "@/components/settings/settings-page";

export default function SettingsRoute() {
  return <AppShell><ModulePage title="System settings" eyebrow="Administration" description="Configure hospital identity, contact details, locale, currency, and interface branding." icon="settings"><SettingsPage /></ModulePage></AppShell>;
}

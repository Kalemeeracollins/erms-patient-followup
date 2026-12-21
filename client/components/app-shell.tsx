"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons";
import { api } from "@/lib/api";
import { notifySessionChanged, useStoredUser } from "@/lib/session";
import type { SystemSettings } from "@/lib/types";

type NavigationItem = { label: string; href: string; icon: IconName };

const primaryNavigation: NavigationItem[] = [
  { label: "Overview", href: "/", icon: "dashboard" },
  { label: "Patients", href: "/patients", icon: "patients" },
  { label: "Follow-ups", href: "/follow-ups", icon: "clipboard" },
  { label: "Appointments", href: "/appointments", icon: "calendar" },
  { label: "Patient visits", href: "/visits", icon: "clipboard" },
  { label: "Laboratory", href: "/laboratory", icon: "activity" },
  { label: "Medication history", href: "/pharmacy", icon: "clipboard" },
  { label: "Billing records", href: "/billing", icon: "activity" },
  { label: "Documents", href: "/documents", icon: "file" },
  { label: "Reports", href: "/reports", icon: "dashboard" },
];

const managementNavigation: NavigationItem[] = [
  { label: "Care team", href: "/team", icon: "users" },
  { label: "Audit logs", href: "/audit-logs", icon: "file" },
  { label: "System settings", href: "/settings", icon: "settings" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const user = useStoredUser();

  useEffect(() => {
    let active = true;
    async function loadSettings() {
      try { const saved = await api.systemSettings(); if (active) setSettings(saved); } catch { /* The shell keeps safe defaults if settings are unavailable. */ }
    }
    loadSettings();
    window.addEventListener("careflow-settings-change", loadSettings);
    return () => { active = false; window.removeEventListener("careflow-settings-change", loadSettings); };
  }, []);

  async function handleLogout() {
    try { await api.logout(); } catch { /* Clear the local session even if the API is unavailable. */ }
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    notifySessionChanged();
    router.replace("/login");
  }

  return (
    <div className="min-h-screen bg-[#f5f8fb] text-[#102a43]">
      {sidebarOpen && <button aria-label="Close navigation" className="fixed inset-0 z-30 bg-[#102a43]/35 lg:hidden" onClick={() => setSidebarOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[268px] flex-col border-r border-[#dce8f0] bg-white px-4 py-5 transition-transform duration-200 lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between px-3">
          <Link href="/" className="flex items-center gap-3" onClick={() => setSidebarOpen(false)}>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0e7490] text-lg font-bold text-white shadow-sm">+</span>
            <span>
              <span className="block text-[15px] font-bold tracking-tight text-[#12344d]">{settings?.shortName ?? "Careflow"}</span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7a96a8]">{settings?.hospitalName ?? "Patient follow-up"}</span>
            </span>
          </Link>
          <button className="rounded-lg p-2 text-[#7a96a8] hover:bg-[#f0f6f9] lg:hidden" onClick={() => setSidebarOpen(false)} aria-label="Close navigation"><Icon name="close" size={18} /></button>
        </div>

        <div className="mt-10 flex-1 space-y-7 overflow-y-auto">
          <NavigationGroup title="Workspace" items={primaryNavigation} pathname={pathname} closeMenu={() => setSidebarOpen(false)} />
          {user?.role === "ADMIN" && <NavigationGroup title="Administration" items={managementNavigation} pathname={pathname} closeMenu={() => setSidebarOpen(false)} />}
        </div>

        <div className="mt-5 rounded-2xl bg-[#e8f6f7] p-4">
          <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#0e7490]"><Icon name="help" size={17} /></div>
          <p className="text-sm font-semibold text-[#12344d]">Need a hand?</p>
          <p className="mt-1 text-xs leading-5 text-[#5c7788]">Your care operations team is here to help.</p>
          <a href="mailto:support@hospital.local" className="mt-3 inline-block text-xs font-bold text-[#0e7490] hover:text-[#155e75]">Contact support <span aria-hidden="true">↗</span></a>
        </div>
      </aside>

      <div className="lg:pl-[268px]">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-[#dce8f0]/80 bg-[#f5f8fb]/90 px-5 backdrop-blur-md sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <button className="rounded-xl border border-[#dce8f0] bg-white p-2.5 text-[#42657a] lg:hidden" onClick={() => setSidebarOpen(true)} aria-label="Open navigation"><Icon name="menu" size={20} /></button>
            <div className="hidden items-center gap-2 text-sm text-[#7890a0] sm:flex"><span>Workspace</span><Icon name="chevron" size={14} /><span className="font-semibold text-[#12344d]">{pathname === "/" ? "Overview" : pathname.replace("/", "").replaceAll("-", " ")}</span></div>
          </div>
          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden h-7 w-px bg-[#dce8f0] sm:block" />
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#d4eef0] text-xs font-bold text-[#0e7490]">{initials(user?.fullName ?? "Guest")}</div>
              <div className="hidden leading-tight sm:block"><p className="text-sm font-bold text-[#12344d]">{user?.fullName ?? "Guest user"}</p><p className="mt-1 text-[11px] font-medium text-[#7890a0]">{user?.role ?? "Sign in to connect"}</p></div>
              <button type="button" onClick={handleLogout} className="inline-flex items-center gap-2 border-l border-[#dce8f0] pl-3 text-xs font-semibold text-[#525252] hover:text-[#161616]" aria-label="Log out"><Icon name="logout" size={17} /><span className="hidden md:inline">Log out</span></button>
            </div>
          </div>
        </header>
        <main className="px-5 py-7 sm:px-8 lg:px-10 lg:py-9">{children}</main>
      </div>
    </div>
  );
}

function initials(name: string) { return name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase(); }

function NavigationGroup({ title, items, pathname, closeMenu }: { title: string; items: NavigationItem[]; pathname: string; closeMenu: () => void }) {
  return (
    <div>
      <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#91a6b4]">{title}</p>
      <nav className="space-y-1" aria-label={title}>
        {items.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return <Link key={item.href} href={item.href} onClick={closeMenu} className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${active ? "bg-[#e8f6f7] text-[#0e7490]" : "text-[#587589] hover:bg-[#f3f8fa] hover:text-[#12344d]"}`}><Icon name={item.icon} size={19} className={active ? "text-[#0e7490]" : "text-[#8ba2b0] group-hover:text-[#0e7490]"} /><span>{item.label}</span>{active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#0e7490]" />}</Link>;
        })}
      </nav>
    </div>
  );
}

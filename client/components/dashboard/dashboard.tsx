"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/icons";
import { StatusPill } from "@/components/status-pill";
import { api, ApiRequestError } from "@/lib/api";
import type { DashboardStats, FollowUp } from "@/lib/types";
import { useStoredUser } from "@/lib/session";

const metricDefinitions = [
  { key: "totalPatients", label: "Total patients", icon: "patients" as const, color: "#0e7490", bg: "#e8f6f7" },
  { key: "todayFollowUps", label: "Today’s follow-ups", icon: "calendar" as const, color: "#6b57b8", bg: "#f0edff" },
  { key: "pendingFollowUps", label: "Pending follow-ups", icon: "clipboard" as const, color: "#b36a00", bg: "#fff4df" },
  { key: "overdueFollowUps", label: "Overdue attention", icon: "activity" as const, color: "#c45442", bg: "#fff0ed" },
] as const;

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(`${value}T00:00:00`));
}

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const user = useStoredUser();

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      try {
        if (!window.localStorage.getItem("accessToken")) {
          if (active) setError("Sign in to view live hospital data.");
          return;
        }
        const [dashboardStats, upcoming] = await Promise.all([api.dashboard(), api.followUps("/followups/upcoming")]);
        if (active) { setStats(dashboardStats); setFollowUps(upcoming.slice(0, 5)); }
      } catch (cause) {
        if (active) setError(cause instanceof ApiRequestError ? cause.message : "The live data service is unavailable.");
      } finally { if (active) setLoading(false); }
    }
    loadDashboard();
    return () => { active = false; };
  }, []);

  const displayDate = useMemo(() => new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date()), []);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return <div className="mx-auto max-w-[1440px]">
    <section className="mb-8 flex flex-col justify-between gap-5 border-b border-[#d8d8d8] pb-6 sm:flex-row sm:items-end"><div><p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#525252]">{displayDate}</p><h1 className="text-[30px] font-semibold tracking-[-0.03em] text-[#161616] sm:text-[36px]">{greeting}{user ? `, ${user.fullName.split(" ")[0]}` : ""}</h1><p className="mt-2 text-sm text-[#525252]">Operational overview for today’s patient follow-up work.</p></div><div className="flex gap-3"><Link href="/patients" className="inline-flex items-center gap-2 bg-[#0f62fe] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0353e9]"><Icon name="plus" size={17} /> Register patient</Link><Link href="/follow-ups" className="hidden items-center gap-2 border border-[#8d8d8d] bg-white px-4 py-3 text-sm font-semibold text-[#161616] transition hover:bg-[#f4f4f4] sm:inline-flex"><Icon name="calendar" size={17} /> Schedule follow-up</Link></div></section>
    {error && <div className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-[#f2d7a8] bg-[#fffaf0] px-5 py-4 sm:flex-row sm:items-center"><div><p className="text-sm font-bold text-[#815000]">Live workspace is not connected</p><p className="mt-1 text-xs text-[#9b753e]">{error}</p></div><Link href="/login" className="text-sm font-bold text-[#0e7490] hover:text-[#155e75]">Sign in to continue <span aria-hidden="true">→</span></Link></div>}
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metricDefinitions.map((metric) => <MetricCard key={metric.key} label={metric.label} value={stats?.[metric.key] ?? null} icon={metric.icon} color={metric.color} bg={metric.bg} loading={loading} />)}</section>
    <section className="mt-7 grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(330px,0.85fr)]"><FollowUpPanel followUps={followUps} loading={loading} error={error} /><HealthPanel stats={stats} loading={loading} /></section>
    <section className="mt-6 grid gap-4 sm:grid-cols-3"><QuickAction href="/patients" icon="patients" title="Patient registry" caption="Search and review patient records" /><QuickAction href="/appointments" icon="calendar" title="Today’s schedule" caption="Coordinate upcoming appointments" /><QuickAction href="/audit-logs" icon="activity" title="Activity & audit" caption="Review important system actions" /></section>
  </div>;
}

function MetricCard({ label, value, icon, color, bg, loading }: { label: string; value: number | null; icon: "patients" | "calendar" | "clipboard" | "activity"; color: string; bg: string; loading: boolean }) {
  return <div className="rounded-2xl border border-[#dce8f0] bg-white p-5 shadow-[0_4px_18px_rgba(28,64,84,0.03)]"><div className="flex items-start justify-between"><span className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ color, backgroundColor: bg }}><Icon name={icon} size={20} /></span><span className="text-[11px] font-semibold text-[#9aadb8]">Live data</span></div><p className="mt-5 text-[28px] font-bold tracking-[-0.04em] text-[#12344d]">{loading ? <span className="inline-block h-8 w-12 animate-pulse rounded-md bg-[#edf3f6]" /> : value ?? "—"}</p><p className="mt-1 text-xs font-semibold text-[#7890a0]">{label}</p></div>;
}

function FollowUpPanel({ followUps, loading, error }: { followUps: FollowUp[]; loading: boolean; error: string | null }) {
  return <div className="rounded-2xl border border-[#dce8f0] bg-white p-5 shadow-[0_4px_18px_rgba(28,64,84,0.03)] sm:p-6"><div className="mb-6 flex items-center justify-between"><div><h2 className="text-base font-bold text-[#12344d]">Upcoming follow-ups</h2><p className="mt-1 text-xs text-[#89a0ae]">The next appointments requiring attention</p></div><Link href="/follow-ups" className="text-xs font-bold text-[#0e7490]">View all <span aria-hidden="true">→</span></Link></div><div className="overflow-x-auto"><table className="w-full min-w-[600px] text-left"><thead><tr className="border-b border-[#edf2f5] text-[10px] font-bold uppercase tracking-[0.14em] text-[#9aadb8]"><th className="pb-3">Patient</th><th className="pb-3">Purpose</th><th className="pb-3">Date</th><th className="pb-3">Status</th></tr></thead><tbody>{loading ? <LoadingRows /> : followUps.length ? followUps.map((followUp) => <tr key={followUp.id} className="border-b border-[#f0f4f6] last:border-0"><td className="py-4"><div className="flex items-center gap-3"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e8f6f7] text-[11px] font-bold text-[#0e7490]">{initials(followUp.patientName)}</span><div><p className="text-sm font-bold text-[#294b61]">{followUp.patientName}</p><p className="mt-0.5 text-[11px] text-[#96aab6]">Patient #{followUp.patientId}</p></div></div></td><td className="py-4 text-sm text-[#637f90]">{followUp.reason || "Clinical review"}</td><td className="py-4 text-sm font-semibold text-[#42657a]">{formatDate(followUp.followUpDate)}</td><td className="py-4"><StatusPill status={followUp.status} /></td></tr>) : <EmptyTable message={error ? "Sign in to load appointments" : "No upcoming follow-ups"} />}</tbody></table></div></div>;
}

function HealthPanel({ stats, loading }: { stats: DashboardStats | null; loading: boolean }) {
  const completed = stats?.completedFollowUps ?? 0;
  const pending = stats?.pendingFollowUps ?? 0;
  const missed = stats?.missedFollowUps ?? 0;
  const total = Math.max(1, completed + pending + missed);
  const completedHeight = Math.max(8, Math.round((completed / total) * 140));
  const pendingHeight = Math.max(8, Math.round((pending / total) * 140));
  const missedHeight = Math.max(8, Math.round((missed / total) * 140));

  return <div className="rounded-2xl border border-[#dce8f0] bg-white p-5 shadow-[0_4px_18px_rgba(28,64,84,0.03)] sm:p-6"><div className="mb-5 flex items-center justify-between"><div><h2 className="text-base font-bold text-[#12344d]">Follow-up health</h2><p className="mt-1 text-xs text-[#89a0ae]">Live outcome distribution</p></div><span className="rounded-full bg-[#e5f7ef] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#20845a]">Live</span></div>
    <div className="flex h-[180px] items-end justify-around gap-4 border-b border-l border-[#dce8f0] px-4 pb-0" aria-label="Follow-up outcome bar chart">
      <ChartBar label="Completed" value={completed} height={loading ? 8 : completedHeight} color="#2ca477" />
      <ChartBar label="Pending" value={pending} height={loading ? 8 : pendingHeight} color="#e3a52c" />
      <ChartBar label="Missed" value={missed} height={loading ? 8 : missedHeight} color="#e27865" />
    </div>
    <div className="mt-7 rounded-xl bg-[#f5f8fb] p-4"><p className="text-xs font-bold text-[#42657a]">Care coordination note</p><p className="mt-1 text-xs leading-5 text-[#89a0ae]">Keep pending follow-ups moving so every patient receives the next step in their care plan.</p></div></div>;
}

function ChartBar({ label, value, height, color }: { label: string; value: number; height: number; color: string }) {
  return <div className="flex h-full flex-1 flex-col items-center justify-end"><span className="mb-2 text-xs font-bold text-[#42657a]">{value}</span><div className="w-full max-w-16 rounded-t-md transition-all duration-500" style={{ height, backgroundColor: color }} /><span className="mt-2 pb-2 text-[10px] font-semibold text-[#7890a0]">{label}</span></div>;
}

function QuickAction({ href, icon, title, caption }: { href: string; icon: "patients" | "calendar" | "activity"; title: string; caption: string }) { return <Link href={href} className="group rounded-2xl border border-[#dce8f0] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#a9d1d8] hover:shadow-[0_8px_22px_rgba(28,64,84,0.06)]"><span className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-[#e8f6f7] text-[#0e7490]"><Icon name={icon} size={18} /></span><p className="text-sm font-bold text-[#294b61]">{title}</p><p className="mt-1 text-xs text-[#89a0ae]">{caption}</p><span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#0e7490] opacity-0 transition group-hover:opacity-100">Open <Icon name="arrow" size={13} /></span></Link>; }
function LoadingRows() { return <>{[1, 2, 3].map((row) => <tr key={row} className="border-b border-[#f0f4f6]"><td colSpan={4} className="py-5"><span className="block h-8 w-full animate-pulse rounded bg-[#f3f7f9]" /></td></tr>)}</>; }
function EmptyTable({ message }: { message: string }) { return <tr><td colSpan={4} className="py-12 text-center text-sm text-[#89a0ae]">{message}</td></tr>; }
function initials(name: string) { return name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase(); }

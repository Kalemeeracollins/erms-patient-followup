"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { MonthlyReport } from "@/lib/types";

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export function ReportsPage() {
  const [month, setMonth] = useState(currentMonth());
  const [report, setReport] = useState<MonthlyReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api.monthlyReport(month)
      .then((result) => { if (active) { setReport(result); setError(null); } })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Monthly report could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [month]);

  const metrics = report ? [
    { label: "Follow-ups", value: report.totalFollowUps.toLocaleString() },
    { label: "Completed", value: report.completedFollowUps.toLocaleString() },
    { label: "Missed", value: report.missedFollowUps.toLocaleString() },
    { label: "Return rate", value: `${report.returnRate.toFixed(1)}%` },
  ] : [];

  return <section className="space-y-4">
    <div className="flex flex-wrap items-end justify-between gap-4 border border-[#d8d8d8] bg-white p-5"><div><h2 className="font-semibold">Monthly follow-up performance</h2><p className="mt-1 text-xs text-[#525252]">Cancelled follow-ups are excluded from the total.</p></div><label className="text-xs font-semibold">Reporting month<input type="month" value={month} onChange={(event) => { const selectedMonth = event.target.value; if (/^\d{4}-(0[1-9]|1[0-2])$/.test(selectedMonth)) { setLoading(true); setError(null); setMonth(selectedMonth); } else { setError("Choose a valid reporting month."); } }} className="mt-1 block border px-3 py-2 text-sm" /></label></div>
    {error && <p role="alert" className="border-l-4 border-[#da1e28] bg-[#fff1f1] p-3 text-sm text-[#a2191f]">{error}</p>}
    {loading ? <div className="border border-[#d8d8d8] bg-white p-8 text-center text-sm">Loading report…</div> : report && <><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(({ label, value }) => <article key={label} className="border border-[#d8d8d8] bg-white p-5"><p className="text-xs font-semibold uppercase tracking-wide text-[#525252]">{label}</p><p className="mt-3 text-3xl font-semibold text-[#00473f]">{value}</p></article>)}</div><div className="grid gap-4 border border-[#d8d8d8] bg-white p-5 lg:grid-cols-[1fr_280px]"><div><h3 className="text-sm font-semibold text-[#161616]">Outcome breakdown</h3><div className="mt-5 space-y-5"><ReportBar label="Completed" value={report.completedFollowUps} total={report.totalFollowUps} color="#24a148" /><ReportBar label="Missed" value={report.missedFollowUps} total={report.totalFollowUps} color="#da1e28" /></div></div><div className="flex min-h-36 items-center justify-center border-l border-[#e0e0e0] pl-5"><div className="text-center"><div className="mx-auto grid h-28 w-28 place-items-center rounded-full" style={{ background: `conic-gradient(#24a148 0 ${Math.min(100, report.returnRate)}%, #e0e0e0 ${Math.min(100, report.returnRate)}% 100%)` }}><div className="grid h-20 w-20 place-items-center rounded-full bg-white"><strong className="text-lg">{report.returnRate.toFixed(1)}%</strong></div></div><p className="mt-3 text-xs font-semibold text-[#525252]">Return rate</p></div></div></div></>}
    <p className="text-xs text-[#525252]">This report reflects follow-up outcomes only; it is not a full financial, clinical quality, or statutory report.</p>
  </section>;
}

function ReportBar({ label, value, total, color }: { label: string; value: number; total: number; color: string }) {
  const percentage = total ? Math.round((value / total) * 100) : 0;
  return <div><div className="mb-2 flex justify-between text-xs"><span className="font-semibold text-[#393939]">{label}</span><span>{value} / {total} ({percentage}% )</span></div><div className="h-3 overflow-hidden rounded-full bg-[#e8e8e8]"><div className="h-full rounded-full transition-all" style={{ width: `${percentage}%`, backgroundColor: color }} /></div></div>;
}

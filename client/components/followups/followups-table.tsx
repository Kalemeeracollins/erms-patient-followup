"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { FollowUp } from "@/lib/types";
import { StatusPill } from "@/components/status-pill";

export function FollowUpsTable() {
  const [items, setItems] = useState<FollowUp[]>([]);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { api.followUps().then(setItems).catch((cause: Error) => setError(cause.message)); }, []);
  return <div className="rounded-2xl border border-[#dce8f0] bg-white shadow-[0_4px_18px_rgba(28,64,84,0.03)]"><div className="border-b border-[#edf2f5] p-5 sm:p-6"><h2 className="text-base font-bold text-[#12344d]">Follow-up register</h2><p className="mt-1 text-xs text-[#89a0ae]">{items.length ? `${items.length} records` : "Live records from the hospital database"}</p></div><div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left"><thead><tr className="border-b border-[#edf2f5] text-[10px] font-bold uppercase tracking-[0.14em] text-[#9aadb8]"><th className="px-6 py-3">Patient</th><th className="py-3">Reason</th><th className="py-3">Scheduled</th><th className="py-3">Status</th></tr></thead><tbody>{error ? <tr><td colSpan={4} className="px-6 py-12 text-center text-sm text-[#c45442]">{error}</td></tr> : items.length ? items.map((item) => <tr key={item.id} className="border-b border-[#f0f4f6] last:border-0"><td className="px-6 py-4"><p className="text-sm font-bold text-[#294b61]">{item.patientName}</p><p className="mt-1 text-[11px] text-[#96aab6]">Patient #{item.patientId}</p></td><td className="text-sm text-[#637f90]">{item.reason || "Clinical review"}</td><td className="text-sm font-semibold text-[#42657a]">{item.followUpDate}</td><td><StatusPill status={item.status} /></td></tr>) : <tr><td colSpan={4} className="px-6 py-14 text-center text-sm text-[#89a0ae]">No follow-up records available. Sign in to load live data.</td></tr>}</tbody></table></div></div>;
}

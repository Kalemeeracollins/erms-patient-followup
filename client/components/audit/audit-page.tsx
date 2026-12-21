"use client";

import { useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import type { AuditLog, PageResult } from "@/lib/types";

export function AuditPage() {
  const [page, setPage] = useState<PageResult<AuditLog> | null>(null);
  const [pageNumber, setPageNumber] = useState(0);
  const [usernameInput, setUsernameInput] = useState("");
  const [actionInput, setActionInput] = useState("");
  const [filters, setFilters] = useState({ username: "", action: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api.auditLogs(pageNumber, 50, filters)
      .then((result) => { if (active) { setPage(result); setError(null); } })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Audit logs could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [filters, pageNumber]);

  function applyFilters(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setPageNumber(0);
    setFilters({ username: usernameInput.trim(), action: actionInput.trim() });
  }

  return <section className="space-y-4">
    <div className="border border-[#d8d8d8] bg-white p-5"><form onSubmit={applyFilters} className="flex flex-wrap items-end gap-3"><label className="text-xs font-semibold">Username<input value={usernameInput} onChange={(event) => setUsernameInput(event.target.value)} className="mt-1 block w-52 border px-3 py-2 text-sm" /></label><label className="text-xs font-semibold">Action<input value={actionInput} onChange={(event) => setActionInput(event.target.value)} placeholder="e.g. API_REQUEST" className="mt-1 block w-52 border px-3 py-2 text-sm" /></label><button className="bg-[#00473f] px-4 py-2 text-sm font-semibold text-white">Filter logs</button></form><p className="mt-3 text-xs text-[#525252]">Audit history is append-only from this view. Access is restricted to administrators.</p></div>
    {error && <p role="alert" className="border-l-4 border-[#da1e28] bg-[#fff1f1] p-3 text-sm text-[#a2191f]">{error}</p>}
    <div className="overflow-x-auto border border-[#d8d8d8] bg-white"><table className="w-full min-w-[800px] text-left"><thead><tr className="border-b bg-[#f4f4f4] text-[11px] uppercase text-[#525252]"><th className="px-4 py-3">Timestamp</th><th className="py-3">User</th><th className="py-3">Action</th><th className="py-3">Entity</th><th className="px-4 py-3">Entity ID</th></tr></thead><tbody>{loading ? <tr><td colSpan={5} className="p-8 text-center text-sm">Loading audit logs…</td></tr> : page?.content.length ? page.content.map((item) => <tr key={item.id} className="border-b"><td className="whitespace-nowrap px-4 py-3 text-xs">{new Date(item.createdAt).toLocaleString()}</td><td className="py-3 text-sm">{item.username}</td><td className="py-3 text-xs font-semibold">{item.action}</td><td className="py-3 text-xs">{item.entityType}</td><td className="px-4 py-3 text-sm">{item.entityId ?? "—"}</td></tr>) : <tr><td colSpan={5} className="p-8 text-center text-sm text-[#525252]">No audit entries match these filters.</td></tr>}</tbody></table></div>
    <div className="flex items-center justify-between text-xs"><span>{page?.totalElements ?? 0} records · Page {(page?.number ?? 0) + 1} of {Math.max(page?.totalPages ?? 0, 1)}</span><div className="flex gap-2"><button disabled={!page || page.first} onClick={() => { setLoading(true); setPageNumber((value) => Math.max(0, value - 1)); }} className="border px-3 py-2 disabled:opacity-40">Previous</button><button disabled={!page || page.last} onClick={() => { setLoading(true); setPageNumber((value) => value + 1); }} className="border px-3 py-2 disabled:opacity-40">Next</button></div></div>
  </section>;
}

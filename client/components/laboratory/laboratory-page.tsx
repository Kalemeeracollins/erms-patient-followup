"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import type { LabOrder, PageResult, Patient } from "@/lib/types";
import { PatientLookup } from "@/components/common/patient-lookup";

export function LaboratoryPage() {
  const [page, setPage] = useState<PageResult<LabOrder> | null>(null);
  const [pageNumber, setPageNumber] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try { setPage(await api.labOrders(pageNumber)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Laboratory orders could not be loaded."); }
    finally { setLoading(false); }
  }, [pageNumber]);
  useEffect(() => {
    let active = true;
    api.labOrders(pageNumber)
      .then((result) => { if (active) { setPage(result); setError(null); } })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Laboratory orders could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [pageNumber]);

  async function action(order: LabOrder, next: "collect" | "review") {
    try {
      if (next === "collect") await api.collectLabOrder(order.id);
      else await api.reviewLabResult(order.id);
      await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "The laboratory order could not be updated."); }
  }

  return <section className="space-y-4">
    <div className="flex flex-col gap-3 border border-[#d8d8d8] bg-white p-5 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="font-semibold">Laboratory orders</h2><p className="mt-1 text-xs text-[#525252]">Results remain marked unreviewed until a doctor or administrator reviews them.</p></div><button onClick={() => setCreateOpen(true)} className="self-start bg-[#00473f] px-4 py-2 text-sm font-semibold text-white">Create order</button></div>
    {error && <p role="alert" className="border-l-4 border-[#da1e28] bg-[#fff1f1] p-3 text-sm text-[#a2191f]">{error}</p>}
    <div className="overflow-x-auto border border-[#d8d8d8] bg-white"><table className="w-full min-w-[900px] text-left"><thead><tr className="border-b bg-[#f4f4f4] text-[11px] uppercase text-[#525252]"><th className="px-4 py-3">Patient</th><th className="py-3">Test</th><th className="py-3">Status</th><th className="py-3">Result</th><th className="py-3">Review</th><th className="px-4 py-3">Action</th></tr></thead><tbody>
      {loading ? <tr><td colSpan={6} className="p-8 text-center text-sm">Loading…</td></tr> : page?.content.length ? page.content.map((order) => <LabOrderRow key={order.id} order={order} onAction={action} onChanged={load} />) : <tr><td colSpan={6} className="p-8 text-center text-sm text-[#525252]">No lab orders found.</td></tr>}
    </tbody></table></div>
    <div className="flex justify-between text-xs"><button disabled={!page || page.first} onClick={() => { setLoading(true); setPageNumber((n) => Math.max(0, n - 1)); }} className="border px-3 py-2 disabled:opacity-40">Previous</button><span>Page {(page?.number ?? 0) + 1} of {Math.max(page?.totalPages ?? 0, 1)}</span><button disabled={!page || page.last} onClick={() => { setLoading(true); setPageNumber((n) => n + 1); }} className="border px-3 py-2 disabled:opacity-40">Next</button></div>
    {createOpen && <CreateLabOrder patient={patient} setPatient={setPatient} onClose={() => setCreateOpen(false)} onCreated={async () => { setCreateOpen(false); setPatient(null); await load(); }} />}
  </section>;
}

function LabOrderRow({ order, onAction, onChanged }: { order: LabOrder; onAction: (order: LabOrder, next: "collect" | "review") => void; onChanged: () => Promise<void> }) {
  const [result, setResult] = useState("");
  const [error, setError] = useState<string | null>(null);
  async function saveResult(event: FormEvent) {
    event.preventDefault();
    setError(null);
    try { await api.enterLabResult(order.id, { resultText: result }); await onChanged(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Result could not be recorded."); }
  }
  return <tr className="border-b align-top"><td className="px-4 py-3 text-sm">{order.patientName}<div className="text-xs text-[#525252]">#{order.patientId}</div></td><td className="py-3 text-sm">{order.testName}<div className="text-xs text-[#525252]">{order.indication}</div></td><td className="py-3 text-xs font-semibold">{order.status.replaceAll("_", " ")}</td><td className="py-3 text-sm">{order.resultText ?? "—"}</td><td className="py-3 text-xs">{order.reviewedBy ?? "Not reviewed"}</td><td className="px-4 py-3">
    {order.status === "ORDERED" && <button className="text-xs font-semibold text-[#0f62fe]" onClick={() => onAction(order, "collect")}>Mark collected</button>}
    {order.status === "COLLECTED" && <form onSubmit={saveResult} className="flex min-w-56 gap-1"><input required value={result} onChange={(event) => setResult(event.target.value)} placeholder="Enter result" className="w-36 border px-2 py-1 text-xs" /><button className="text-xs font-semibold text-[#0f62fe]">Save</button></form>}
    {order.status === "RESULT_ENTERED" && <button className="text-xs font-semibold text-[#0f62fe]" onClick={() => onAction(order, "review")}>Review result</button>}
    {error && <p role="alert" className="mt-1 text-xs text-[#a2191f]">{error}</p>}
  </td></tr>;
}

function CreateLabOrder({ patient, setPatient, onClose, onCreated }: { patient: Patient | null; setPatient: (patient: Patient | null) => void; onClose: () => void; onCreated: () => Promise<void> }) {
  const [testName, setTestName] = useState("");
  const [indication, setIndication] = useState("");
  const [error, setError] = useState<string | null>(null);
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!patient) { setError("Select a patient."); return; }
    try { await api.createLabOrder({ patientId: patient.id, testName, indication }); await onCreated(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Order could not be created."); }
  }
  return <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="lab-order-title"><form onSubmit={submit} className="my-8 w-full max-w-xl space-y-4 bg-white p-6"><h2 id="lab-order-title" className="text-lg font-semibold">Create laboratory order</h2><PatientLookup onSelect={setPatient} />{patient && <p className="text-sm text-[#0e6027]">{patient.fullName} · {patient.patientNumber}</p>}<label className="block text-xs font-semibold">Test name<input required maxLength={160} value={testName} onChange={(event) => setTestName(event.target.value)} className="mt-1 block w-full border px-3 py-2 text-sm" /></label><label className="block text-xs font-semibold">Clinical indication<input maxLength={1000} value={indication} onChange={(event) => setIndication(event.target.value)} className="mt-1 block w-full border px-3 py-2 text-sm" /></label>{error && <p role="alert" className="text-sm text-[#a2191f]">{error}</p>}<div className="flex justify-end gap-2"><button type="button" onClick={onClose} className="border px-4 py-2 text-sm">Close</button><button className="bg-[#00473f] px-4 py-2 text-sm font-semibold text-white">Create order</button></div></form></div>;
}

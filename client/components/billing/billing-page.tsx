"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import type { BillCharge, PageResult, Patient } from "@/lib/types";
import { PatientLookup } from "@/components/common/patient-lookup";

export function BillingPage() {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [charges, setCharges] = useState<PageResult<BillCharge> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const load = useCallback(async () => {
    if (!patient) return;
    setError(null);
    try { setCharges(await api.billCharges(patient.id)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Billing records could not be loaded."); }
  }, [patient]);
  useEffect(() => {
    let active = true;
    if (!patient) return;
    api.billCharges(patient.id)
      .then((result) => { if (active) { setCharges(result); setError(null); } })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Billing records could not be loaded."); });
    return () => { active = false; };
  }, [patient]);

  async function payment(charge: BillCharge, payload: { amountUgx: number; method: "CASH" | "BANK_TRANSFER" | "MOBILE_MONEY" | "INSURANCE" | "OTHER"; reference?: string }) {
    try { await api.recordBillPayment(charge.id, payload); await load(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Payment entry failed."); }
  }

  return <section className="space-y-4">
    <div className="border border-[#f2d7a8] bg-[#fffaf0] p-4 text-sm text-[#815000]"><strong>Manual UGX recordkeeping only.</strong> This module does not calculate tax, submit fiscal invoices, process payments, or reconcile insurance.</div>
    <div className="border border-[#d8d8d8] bg-white p-5"><h2 className="mb-3 font-semibold">Find patient billing record</h2><PatientLookup onSelect={(selected) => { setPatient(selected); setCharges(null); setError(null); }} />{patient && <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><p className="text-sm font-semibold">{patient.fullName} · {patient.patientNumber}</p><button onClick={() => setAddOpen(true)} className="bg-[#00473f] px-4 py-2 text-sm font-semibold text-white">Add charge</button></div>}</div>
    {error && <p role="alert" className="border-l-4 border-[#da1e28] bg-[#fff1f1] p-3 text-sm text-[#a2191f]">{error}</p>}
    {patient && <div className="space-y-3">{charges?.content.length ? charges.content.map((charge) => <ChargeCard key={charge.id} charge={charge} onPayment={payment} />) : <div className="border border-[#d8d8d8] bg-white p-8 text-center text-sm text-[#525252]">{charges ? "No billing entries." : "Loading billing entries…"}</div>}</div>}
    {addOpen && patient && <ChargeForm patient={patient} onClose={() => setAddOpen(false)} onCreated={async () => { setAddOpen(false); await load(); }} />}
  </section>;
}

function ChargeCard({ charge, onPayment }: { charge: BillCharge; onPayment: (charge: BillCharge, payload: { amountUgx: number; method: "CASH" | "BANK_TRANSFER" | "MOBILE_MONEY" | "INSURANCE" | "OTHER"; reference?: string }) => Promise<void> }) {
  const [amountUgx, setAmountUgx] = useState(String(charge.balanceUgx));
  const [method, setMethod] = useState<"CASH" | "BANK_TRANSFER" | "MOBILE_MONEY" | "INSURANCE" | "OTHER">("CASH");
  const [reference, setReference] = useState("");
  async function submit(event: FormEvent) { event.preventDefault(); await onPayment(charge, { amountUgx: Number(amountUgx), method, reference }); }
  return <article className="border border-[#d8d8d8] bg-white p-5"><div className="flex flex-wrap justify-between gap-3"><div><h3 className="font-semibold">{charge.description}</h3><p className="mt-1 text-xs text-[#525252]">Charge #{charge.id} · {charge.status}</p></div><div className="text-right text-sm"><p>Total: UGX {charge.amountUgx.toLocaleString("en-UG")}</p><p>Paid: UGX {charge.paidUgx.toLocaleString("en-UG")} · Balance: <strong>UGX {charge.balanceUgx.toLocaleString("en-UG")}</strong></p></div></div>
    {charge.payments.length > 0 && <ul className="mt-3 border-t pt-3 text-xs text-[#525252]">{charge.payments.map((item) => <li key={item.id}>{new Date(item.createdAt).toLocaleString()} — UGX {item.amountUgx.toLocaleString("en-UG")} · {item.method} {item.reference && `· ${item.reference}`}</li>)}</ul>}
    {charge.balanceUgx > 0 && charge.status !== "CANCELLED" && <form onSubmit={submit} className="mt-4 flex flex-wrap items-end gap-2 border-t pt-4"><label className="text-xs font-semibold">Amount (UGX)<input required type="number" min={1} max={charge.balanceUgx} value={amountUgx} onChange={(event) => setAmountUgx(event.target.value)} className="mt-1 block w-36 border px-2 py-2 text-sm" /></label><label className="text-xs font-semibold">Method<select value={method} onChange={(event) => setMethod(event.target.value as typeof method)} className="mt-1 block border px-2 py-2 text-sm"><option>CASH</option><option>BANK_TRANSFER</option><option>MOBILE_MONEY</option><option>INSURANCE</option><option>OTHER</option></select></label><label className="text-xs font-semibold">Reference<input maxLength={120} value={reference} onChange={(event) => setReference(event.target.value)} className="mt-1 block w-36 border px-2 py-2 text-sm" /></label><button className="bg-[#00473f] px-4 py-2 text-sm font-semibold text-white">Record payment</button></form>}
  </article>;
}

function ChargeForm({ patient, onClose, onCreated }: { patient: Patient; onClose: () => void; onCreated: () => Promise<void> }) {
  const [description, setDescription] = useState("");
  const [amountUgx, setAmountUgx] = useState("");
  const [error, setError] = useState<string | null>(null);
  async function submit(event: FormEvent) {
    event.preventDefault();
    try { await api.createBillCharge({ patientId: patient.id, description, amountUgx: Number(amountUgx) }); await onCreated(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Charge could not be recorded."); }
  }
  return <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="charge-title"><form onSubmit={submit} className="my-8 w-full max-w-lg space-y-4 bg-white p-6"><h2 id="charge-title" className="text-lg font-semibold">Add charge</h2><p className="text-sm">{patient.fullName}</p><label className="block text-xs font-semibold">Description<input required maxLength={240} value={description} onChange={(event) => setDescription(event.target.value)} className="mt-1 block w-full border px-3 py-2 text-sm" /></label><label className="block text-xs font-semibold">Amount (whole UGX)<input required type="number" min={1} step={1} value={amountUgx} onChange={(event) => setAmountUgx(event.target.value)} className="mt-1 block w-full border px-3 py-2 text-sm" /></label>{error && <p role="alert" className="text-sm text-[#a2191f]">{error}</p>}<div className="flex justify-end gap-2"><button type="button" onClick={onClose} className="border px-4 py-2 text-sm">Close</button><button className="bg-[#00473f] px-4 py-2 text-sm font-semibold text-white">Save charge</button></div></form></div>;
}

"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import type { FollowUp, FollowUpRequest, Patient, RescheduleRequest, Visit } from "@/lib/types";
import { useStoredUser } from "@/lib/session";
import { StatusPill } from "@/components/status-pill";
import { Icon } from "@/components/icons";

const today = new Date().toISOString().slice(0, 10);
const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

export function FollowUpsTable() {
  const user = useStoredUser();
  const canManage = user?.role === "ADMIN" || user?.role === "DOCTOR" || user?.role === "NURSE";
  const [items, setItems] = useState<FollowUp[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [referencesLoading, setReferencesLoading] = useState(true);
  const [referenceError, setReferenceError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [rescheduleItem, setRescheduleItem] = useState<FollowUp | null>(null);

  const load = () => {
    setLoading(true); setError(null);
    api.followUps().then(setItems).catch((cause: Error) => setError(cause.message)).finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    api.followUps()
      .then((followUps) => { if (active) setItems(followUps); })
      .catch((cause: Error) => { if (active) setError(cause.message); })
      .finally(() => { if (active) setLoading(false); });
    Promise.allSettled([api.patients(), api.visits()])
      .then(([patientResult, visitResult]) => {
        if (!active) return;
        if (patientResult.status === "fulfilled") setPatients(patientResult.value);
        if (visitResult.status === "fulfilled") setVisits(visitResult.value);
        if (patientResult.status === "rejected" || visitResult.status === "rejected") {
          setReferenceError("Some patient or originating-visit details could not be loaded. Follow-up creation will fetch visits after you select a patient.");
        }
      })
      .finally(() => { if (active) setReferencesLoading(false); });
    return () => { active = false; };
  }, []);

  async function changeStatus(item: FollowUp, action: "complete" | "miss" | "cancel") {
    setNotice(null); setError(null);
    try {
      if (action === "complete") await api.completeFollowUp(item.id);
      if (action === "miss") await api.missFollowUp(item.id);
      if (action === "cancel") await api.cancelFollowUp(item.id);
      setNotice(`Follow-up for ${item.patientName} updated.`);
      load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "The follow-up could not be updated."); }
  }

  function handleCreated(item: FollowUp) { setItems((current) => [item, ...current]); setCreateOpen(false); setNotice("Follow-up scheduled successfully."); }
  function handleRescheduled(item: FollowUp) { setItems((current) => current.map((currentItem) => currentItem.id === item.id ? item : currentItem)); setRescheduleItem(null); setNotice("Follow-up rescheduled successfully."); }

  return <>
    <section className="border border-[#d8d8d8] bg-white">
      <div className="flex flex-col gap-4 border-b border-[#e0e0e0] p-5 md:flex-row md:items-center md:justify-between"><div><h2 className="text-base font-semibold text-[#161616]">Follow-up register</h2><p className="mt-1 text-xs text-[#525252]">{loading ? "Loading records…" : `${items.length} care plan ${items.length === 1 ? "step" : "steps"}`}</p></div>{canManage && <button type="button" disabled={referencesLoading || patients.length === 0} onClick={() => setCreateOpen(true)} className="inline-flex h-10 items-center justify-center gap-2 self-start bg-[#00473f] px-4 text-sm font-semibold text-white hover:bg-[#003b35] disabled:cursor-not-allowed disabled:opacity-50"><Icon name="plus" size={17} /> {referencesLoading ? "Loading patients…" : "Schedule follow-up"}</button>}</div>
      {notice && <div className="m-5 border-l-4 border-[#51a351] bg-[#defbe6] px-4 py-3 text-sm text-[#0e6027]" role="status">{notice}</div>}
      {error && <div className="m-5 flex items-start gap-3 border-l-4 border-[#da1e28] bg-[#fff1f1] px-4 py-3 text-sm text-[#161616]" role="alert"><Icon name="activity" size={18} className="mt-0.5 text-[#da1e28]" /><div><p className="font-semibold">Unable to complete the request</p><p className="mt-1 text-[#525252]">{error}</p><button type="button" onClick={load} className="mt-2 font-semibold text-[#0f62fe] hover:underline">Reload follow-ups</button></div></div>}
      {referenceError && <p role="status" className="mx-5 mt-4 border-l-4 border-[#f1c21b] bg-[#fcf4d6] p-3 text-sm text-[#684e00]">{referenceError}</p>}
      <div className="overflow-x-auto"><table className="w-full min-w-[1100px] text-left"><thead><tr className="border-b border-[#e0e0e0] bg-[#f4f4f4] text-[11px] font-semibold uppercase tracking-wider text-[#525252]"><th className="px-5 py-3">Patient</th><th className="py-3">Originating visit / procedure</th><th className="py-3">Follow-up reason</th><th className="py-3">Scheduled</th><th className="py-3">Status</th><th className="px-5 py-3">Actions</th></tr></thead><tbody>{loading ? <LoadingRows /> : items.length ? items.map((item) => {
        const visit = visits.find((record) => record.id === item.visitId);
        return <tr key={item.id} className="border-b border-[#e0e0e0] hover:bg-[#f4f4f4]"><td className="px-5 py-4"><p className="text-sm font-semibold text-[#161616]">{item.patientName}</p><p className="mt-1 text-xs text-[#525252]">Patient #{item.patientId}</p></td><td className="py-4 text-sm"><p className="font-semibold">{visit?.visitNumber ?? `Visit #${item.visitId}`}</p><p className="mt-1 text-xs text-[#525252]">{visit?.reasonForVisit || visit?.diagnosis || "Clinical visit"}{visit?.visitDate ? ` · ${visit.visitDate}` : ""}</p>{visit?.treatment && <p className="mt-1 text-xs text-[#525252]">Procedure/treatment: {visit.treatment}</p>}</td><td className="text-sm text-[#393939]">{item.reason || "Clinical review"}</td><td className="text-sm text-[#393939]">{item.followUpDate}</td><td><StatusPill status={item.status} /></td><td className="px-5"><ActionButtons item={item} canManage={canManage} onAction={changeStatus} onReschedule={setRescheduleItem} /></td></tr>;
      }) : <tr><td colSpan={6} className="px-5 py-16 text-center text-sm text-[#525252]">No follow-up records available.</td></tr>}</tbody></table></div>
    </section>
    {createOpen && <FollowUpForm patients={patients} onClose={() => setCreateOpen(false)} onCreated={handleCreated} />}
    {rescheduleItem && <RescheduleForm item={rescheduleItem} onClose={() => setRescheduleItem(null)} onRescheduled={handleRescheduled} />}
  </>;
}

function ActionButtons({ item, canManage, onAction, onReschedule }: { item: FollowUp; canManage: boolean | undefined; onAction: (item: FollowUp, action: "complete" | "miss" | "cancel") => void; onReschedule: (item: FollowUp) => void }) {
  if (!canManage || item.status !== "PENDING") return <span className="text-xs text-[#8d8d8d]">No actions</span>;
  return <div className="flex flex-wrap gap-2"><button type="button" onClick={() => onAction(item, "complete")} className="text-xs font-semibold text-[#0e6027] hover:underline">Complete</button><button type="button" onClick={() => onReschedule(item)} className="text-xs font-semibold text-[#363463] hover:underline">Reschedule</button><button type="button" onClick={() => onAction(item, "miss")} className="text-xs font-semibold text-[#a2191f] hover:underline">Missed</button><button type="button" onClick={() => onAction(item, "cancel")} className="text-xs font-semibold text-[#525252] hover:underline">Cancel</button></div>;
}

function FollowUpForm({ patients, onClose, onCreated }: { patients: Patient[]; onClose: () => void; onCreated: (item: FollowUp) => void }) {
  const [form, setForm] = useState<FollowUpRequest>({ patientId: 0, visitId: 0, followUpDate: today });
  const [patientVisits, setPatientVisits] = useState<Visit[]>([]);
  const [visitsLoading, setVisitsLoading] = useState(false);
  const [visitError, setVisitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false); const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);
  function update(field: keyof FollowUpRequest, value: string | number) { setForm((current) => ({ ...current, [field]: value })); }
  async function selectPatient(patientId: number) {
    const currentRequest = ++requestId.current;
    setForm((current) => ({ ...current, patientId, visitId: 0 }));
    setPatientVisits([]);
    setVisitError(null);
    if (!patientId) { setVisitsLoading(false); return; }
    setVisitsLoading(true);
    try {
      const results = await api.patientVisits(patientId);
      if (requestId.current === currentRequest) setPatientVisits(results);
    } catch (cause) {
      if (requestId.current === currentRequest) setVisitError(cause instanceof Error ? cause.message : "Visits for this patient could not be loaded.");
    } finally {
      if (requestId.current === currentRequest) setVisitsLoading(false);
    }
  }
  const selectedVisit = patientVisits.find((visit) => visit.id === form.visitId);
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setSubmitting(true); setError(null); try { onCreated(await api.createFollowUp(form)); } catch (cause) { setError(cause instanceof Error ? cause.message : "Follow-up could not be scheduled."); } finally { setSubmitting(false); } }
  return <Modal title="Schedule follow-up" onClose={onClose}><form onSubmit={submit} className="space-y-5"><p className="text-sm text-[#525252]">Select the patient, then link the follow-up to the visit or procedure that requires review.</p>{error && <FormError message={error} />}<Field label="Patient" required><select required value={form.patientId || ""} onChange={(event) => void selectPatient(Number(event.target.value))}><option value="">Select patient</option>{patients.map((patient) => <option key={patient.id} value={patient.id}>{patient.patientNumber} — {patient.fullName}</option>)}</select></Field><Field label="Visit / procedure to follow up" required><select required disabled={!form.patientId || visitsLoading || patientVisits.length === 0} value={form.visitId || ""} onChange={(event) => update("visitId", Number(event.target.value))}><option value="">{!form.patientId ? "Select a patient first" : visitsLoading ? "Loading this patient's visits…" : visitError ? "Visits unavailable" : patientVisits.length === 0 ? "No visits recorded for this patient" : "Select visit / procedure"}</option>{patientVisits.map((visit) => <option key={visit.id} value={visit.id}>{visit.visitNumber} · {visit.visitDate} · {visit.reasonForVisit || visit.diagnosis || "Clinical visit"}{visit.treatment ? ` · ${visit.treatment}` : ""}</option>)}</select></Field>{visitsLoading && <p role="status" className="text-xs text-[#525252]">Loading visits for the selected patient…</p>}{visitError && <FormError message={visitError} />}{form.patientId && !visitsLoading && !visitError && patientVisits.length === 0 && <p role="status" className="border-l-4 border-[#f1c21b] bg-[#fcf4d6] p-3 text-sm text-[#684e00]">Record the consultation or procedure first; a follow-up must be linked to an existing visit.</p>}{selectedVisit && <div className="border border-[#d8d8d8] bg-[#f4f4f4] p-3 text-sm"><p className="font-semibold">{selectedVisit.visitNumber} · {selectedVisit.visitDate}</p><p className="mt-1 text-xs text-[#525252]">Reason: {selectedVisit.reasonForVisit || "Not recorded"} · Diagnosis: {selectedVisit.diagnosis || "Not recorded"}</p>{selectedVisit.treatment && <p className="mt-1 text-xs text-[#525252]">Procedure/treatment: {selectedVisit.treatment}</p>}</div>}<Field label="Follow-up date" required><input required type="date" min={today} value={form.followUpDate} onChange={(event) => update("followUpDate", event.target.value)} /></Field><Field label="Follow-up reason"><input required maxLength={1000} value={form.reason ?? ""} onChange={(event) => update("reason", event.target.value)} placeholder="e.g. Review after procedure or assess treatment response" /></Field><Field label="Care-team notes"><textarea value={form.notes ?? ""} onChange={(event) => update("notes", event.target.value)} rows={3} maxLength={2000} /></Field><ModalActions onClose={onClose} submitting={submitting || visitsLoading} label="Schedule follow-up" /></form></Modal>;
}

function RescheduleForm({ item, onClose, onRescheduled }: { item: FollowUp; onClose: () => void; onRescheduled: (item: FollowUp) => void }) {
  const [form, setForm] = useState<RescheduleRequest>({ newDate: "", reason: "" }); const [submitting, setSubmitting] = useState(false); const [error, setError] = useState<string | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setSubmitting(true); setError(null); try { onRescheduled(await api.rescheduleFollowUp(item.id, form)); } catch (cause) { setError(cause instanceof Error ? cause.message : "Follow-up could not be rescheduled."); } finally { setSubmitting(false); } }
  return <Modal title="Reschedule follow-up" onClose={onClose}><form onSubmit={submit} className="space-y-5"><p className="text-sm text-[#525252]">Choose a future date for {item.patientName}.</p>{error && <FormError message={error} />}<Field label="New date" required><input required type="date" min={tomorrow} value={form.newDate} onChange={(event) => setForm((current) => ({ ...current, newDate: event.target.value }))} /></Field><Field label="Reason"><textarea rows={3} value={form.reason ?? ""} onChange={(event) => setForm((current) => ({ ...current, reason: event.target.value }))} /></Field><ModalActions onClose={onClose} submitting={submitting} label="Save new date" /></form></Modal>;
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) { return <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#161616]/60 p-4 sm:p-8" role="dialog" aria-modal="true" aria-labelledby="followup-form-title"><div className="my-8 w-full max-w-xl border border-[#d8d8d8] bg-white shadow-2xl"><div className="flex items-start justify-between border-b border-[#e0e0e0] bg-[#f4f4f4] px-6 py-5"><div><p className="text-xs font-semibold uppercase tracking-wider text-[#525252]">Care coordination</p><h2 id="followup-form-title" className="mt-1 text-xl font-semibold text-[#161616]">{title}</h2></div><button type="button" onClick={onClose} className="p-2 text-[#525252] hover:bg-[#e0e0e0]" aria-label="Close dialog"><Icon name="close" size={20} /></button></div><div className="px-6 py-6">{children}</div></div></div>; }
function ModalActions({ onClose, submitting, label }: { onClose: () => void; submitting: boolean; label: string }) { return <div className="flex flex-col-reverse gap-3 border-t border-[#e0e0e0] pt-5 sm:flex-row sm:justify-end"><button type="button" onClick={onClose} className="h-11 border border-[#8d8d8d] px-5 text-sm font-semibold text-[#161616] hover:bg-[#e0e0e0]">Cancel</button><button type="submit" disabled={submitting} className="h-11 bg-[#00473f] px-5 text-sm font-semibold text-white hover:bg-[#003b35] disabled:cursor-not-allowed disabled:opacity-60">{submitting ? "Saving…" : label}</button></div>; }
function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) { return <label className="block text-sm text-[#161616]"><span className="mb-2 block text-xs font-semibold text-[#393939]">{label}{required && <span className="ml-1 text-[#da1e28]" aria-hidden="true">*</span>}</span>{children}</label>; }
function FormError({ message }: { message: string }) { return <div className="border-l-4 border-[#da1e28] bg-[#fff1f1] px-4 py-3 text-sm text-[#161616]" role="alert">{message}</div>; }
function LoadingRows() { return <>{[1, 2, 3].map((row) => <tr key={row} className="border-b border-[#e0e0e0]"><td colSpan={6} className="px-5 py-5"><span className="block h-5 w-full animate-pulse bg-[#e0e0e0]" /></td></tr>)}</>; }

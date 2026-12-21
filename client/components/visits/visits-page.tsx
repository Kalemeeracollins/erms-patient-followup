"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import type { ClinicalNote, ClinicalNoteRequest, Patient, Visit } from "@/lib/types";
import { PatientLookup } from "@/components/common/patient-lookup";
import { PatientVisitForm } from "@/components/visits/patient-visit-form";

export function VisitsPage() {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [notesVisit, setNotesVisit] = useState<Visit | null>(null);

  const load = useCallback(async () => {
    if (!patient) return;
    setLoading(true);
    setError(null);
    try { setVisits(await api.patientVisits(patient.id)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Consultations could not be loaded."); }
    finally { setLoading(false); }
  }, [patient]);

  useEffect(() => {
    if (!patient) return;
    let active = true;
    api.patientVisits(patient.id)
      .then((result) => { if (active) { setVisits(result); setError(null); } })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Consultations could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [patient]);

  return <section className="space-y-4">
    <div className="border border-[#f2d7a8] bg-[#fffaf0] p-4 text-sm text-[#815000]"><strong>Clinical documentation.</strong> Records support care documentation only and do not provide diagnosis, treatment recommendations, or decision support. Signed notes are locked; corrections must be recorded as linked amendments.</div>
    <div className="border border-[#d8d8d8] bg-white p-5"><h2 className="mb-3 font-semibold">Find patient</h2><PatientLookup onSelect={(selected) => { setPatient(selected); setVisits([]); setNotesVisit(null); setError(null); setLoading(true); }} />{patient && <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><p className="text-sm font-semibold">{patient.fullName} · {patient.patientNumber}</p><button onClick={() => setCreateOpen(true)} className="bg-[#00473f] px-4 py-2 text-sm font-semibold text-white">Record patient visit</button></div>}</div>
    {error && <p role="alert" className="border-l-4 border-[#da1e28] bg-[#fff1f1] p-3 text-sm text-[#a2191f]">{error}</p>}
    {patient && <div className="space-y-3">{loading ? <div className="border border-[#d8d8d8] bg-white p-8 text-center text-sm">Loading consultations…</div> : visits.length ? visits.map((visit) => <article key={visit.id} className="border border-[#d8d8d8] bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-[#525252]">{visit.visitNumber} · {visit.visitDate}</p><h3 className="mt-1 font-semibold">{visit.reasonForVisit || "Consultation"}</h3><p className="mt-1 text-sm text-[#525252]">{visit.patientName}</p></div><button onClick={() => setNotesVisit(visit)} className="border border-[#8d8d8d] px-3 py-2 text-sm font-semibold">Clinical notes</button></div><dl className="mt-4 grid gap-3 border-t pt-4 text-sm sm:grid-cols-2"><div><dt className="text-xs font-semibold text-[#525252]">Diagnosis</dt><dd className="mt-1">{visit.diagnosis || "Not recorded"}</dd></div><div><dt className="text-xs font-semibold text-[#525252]">Treatment recorded</dt><dd className="mt-1">{visit.treatment || "Not recorded"}</dd></div><div><dt className="text-xs font-semibold text-[#525252]">Follow-up required</dt><dd className="mt-1">{visit.followUpRequired ? `Yes${visit.nextReviewDate ? ` · ${visit.nextReviewDate}` : ""}` : "Not indicated"}</dd></div><div><dt className="text-xs font-semibold text-[#525252]">Additional notes</dt><dd className="mt-1">{visit.notes || "None"}</dd></div></dl></article>) : <div className="border border-[#d8d8d8] bg-white p-8 text-center text-sm text-[#525252]">No consultations recorded for this patient.</div>}</div>}
    {createOpen && patient && <PatientVisitForm patient={patient} presentation="dialog" onCancel={() => setCreateOpen(false)} onSaved={async () => { setCreateOpen(false); await load(); }} />}
    {notesVisit && <ClinicalNotesPanel visit={notesVisit} onClose={() => setNotesVisit(null)} />}
  </section>;
}

function ClinicalNotesPanel({ visit, onClose }: { visit: Visit; onClose: () => void }) {
  const [notes, setNotes] = useState<ClinicalNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ note?: ClinicalNote; amendmentOf?: ClinicalNote } | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try { setNotes(await api.clinicalNotes(visit.id)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Clinical notes could not be loaded."); }
    finally { setLoading(false); }
  }, [visit.id]);

  useEffect(() => {
    let active = true;
    api.clinicalNotes(visit.id)
      .then((result) => { if (active) { setNotes(result); setError(null); } })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Clinical notes could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [visit.id]);

  async function sign(note: ClinicalNote) {
    if (!window.confirm("Sign and lock this clinical note? It cannot be edited after signing.")) return;
    setError(null);
    try { await api.signClinicalNote(visit.id, note.id); await load(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Clinical note could not be signed."); }
  }

  return <div className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="notes-title"><div className="my-8 w-full max-w-3xl space-y-4 bg-white p-6"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-wide text-[#525252]">{visit.visitNumber} · {visit.visitDate}</p><h2 id="notes-title" className="mt-1 text-lg font-semibold">Clinical notes</h2></div><button onClick={onClose} className="border px-3 py-2 text-sm">Close</button></div>{error && <p role="alert" className="border-l-4 border-[#da1e28] bg-[#fff1f1] p-3 text-sm text-[#a2191f]">{error}</p>}<div className="flex justify-end"><button onClick={() => setEditing({})} className="bg-[#00473f] px-4 py-2 text-sm font-semibold text-white">New draft</button></div>{loading ? <p className="py-8 text-center text-sm">Loading clinical notes…</p> : notes.length ? <div className="space-y-3">{notes.map((note) => <article key={note.id} className="border border-[#d8d8d8] p-4"><div className="flex flex-wrap justify-between gap-2"><div><strong className="text-sm">{note.status}</strong><p className="text-xs text-[#525252]">By {note.authorName} · {new Date(note.createdAt).toLocaleString()}{note.supersedesId ? ` · Amendment to #${note.supersedesId}` : ""}</p></div><div className="flex gap-3 text-xs">{note.status === "DRAFT" && <><button onClick={() => setEditing({ note })} className="font-semibold text-[#0f62fe]">Edit draft</button><button onClick={() => void sign(note)} className="font-semibold text-[#0f62fe]">Sign and lock</button></>}{note.status === "SIGNED" && <button onClick={() => setEditing({ amendmentOf: note })} className="font-semibold text-[#0f62fe]">Create amendment</button>}</div></div><div className="mt-3 grid gap-3 text-sm sm:grid-cols-2">{([["Subjective", note.subjective], ["Objective", note.objective], ["Assessment", note.assessment], ["Plan", note.plan]] as const).map(([label, value]) => <div key={label}><h3 className="text-xs font-semibold text-[#525252]">{label}</h3><p className="mt-1 whitespace-pre-wrap">{value || "Not recorded"}</p></div>)}</div>{note.signedAt && <p className="mt-3 border-t pt-2 text-xs text-[#525252]">Signed {new Date(note.signedAt).toLocaleString()}</p>}</article>)}</div> : <p className="py-8 text-center text-sm text-[#525252]">No notes have been added to this consultation.</p>}{editing && <ClinicalNoteForm visitId={visit.id} mode={editing.note ? "edit" : editing.amendmentOf ? "amend" : "create"} note={editing.note} amendmentOf={editing.amendmentOf} onClose={() => setEditing(null)} onSaved={async () => { setEditing(null); await load(); }} />}</div></div>;
}

function ClinicalNoteForm({ visitId, mode, note, amendmentOf, onClose, onSaved }: { visitId: number; mode: "create" | "edit" | "amend"; note?: ClinicalNote; amendmentOf?: ClinicalNote; onClose: () => void; onSaved: () => Promise<void> }) {
  const [form, setForm] = useState<ClinicalNoteRequest>({ subjective: note?.subjective ?? "", objective: note?.objective ?? "", assessment: note?.assessment ?? "", plan: note?.plan ?? "" });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  function update(field: keyof ClinicalNoteRequest, value: string) { setForm((current) => ({ ...current, [field]: value })); }
  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (mode === "edit" && note) await api.updateClinicalNote(visitId, note.id, form);
      else if (mode === "amend" && amendmentOf) await api.amendClinicalNote(visitId, amendmentOf.id, form);
      else await api.createClinicalNote(visitId, form);
      await onSaved();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Clinical note could not be saved."); }
    finally { setSaving(false); }
  }
  const title = mode === "edit" ? "Edit draft note" : mode === "amend" ? "Create note amendment" : "New clinical note draft";
  return <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="clinical-note-form-title"><form onSubmit={submit} className="my-8 w-full max-w-2xl space-y-4 bg-white p-6"><h2 id="clinical-note-form-title" className="text-lg font-semibold">{title}</h2>{mode === "amend" && <p className="text-xs text-[#815000]">This creates a new linked draft. The signed note remains unchanged.</p>}{([["subjective", "Subjective"], ["objective", "Objective"], ["assessment", "Assessment"], ["plan", "Plan"]] as const).map(([field, label]) => <label key={field} className="block text-xs font-semibold">{label}<textarea maxLength={4000} value={form[field] ?? ""} onChange={(event) => update(field, event.target.value)} rows={3} className="mt-1 block w-full border px-3 py-2 text-sm" /></label>)}{error && <p role="alert" className="text-sm text-[#a2191f]">{error}</p>}<p className="text-xs text-[#525252]">Signing requires an assessment or plan and prevents further edits.</p><div className="flex justify-end gap-2"><button type="button" onClick={onClose} className="border px-4 py-2 text-sm">Cancel</button><button disabled={saving} className="bg-[#00473f] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Saving…" : "Save draft"}</button></div></form></div>;
}

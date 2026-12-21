"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import type { MedicationRecord, PageResult, Patient } from "@/lib/types";
import { PatientLookup } from "@/components/common/patient-lookup";

export function PharmacyPage() {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [records, setRecords] = useState<PageResult<MedicationRecord> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const load = useCallback(async () => {
    if (!patient) return;
    setError(null);
    try { setRecords(await api.medicationRecords(patient.id)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Medication records could not be loaded."); }
  }, [patient]);
  useEffect(() => {
    let active = true;
    if (!patient) return;
    api.medicationRecords(patient.id)
      .then((result) => { if (active) { setRecords(result); setError(null); } })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Medication records could not be loaded."); });
    return () => { active = false; };
  }, [patient]);

  async function stop(record: MedicationRecord) {
    try { await api.stopMedicationRecord(record.id); await load(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Medication record could not be stopped."); }
  }

  return <section className="space-y-4">
    <div className="border border-[#f2d7a8] bg-[#fffaf0] p-4 text-sm text-[#815000]"><strong>Medication history only.</strong> This module does not prescribe, dispense, check interactions, or manage stock. Confirm medication decisions with a qualified clinician.</div>
    <div className="border border-[#d8d8d8] bg-white p-5"><h2 className="mb-3 font-semibold">Find patient</h2><PatientLookup onSelect={(selected) => { setPatient(selected); setRecords(null); setError(null); }} />{patient && <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><p className="text-sm font-semibold">{patient.fullName} · {patient.patientNumber}</p><button onClick={() => setAddOpen(true)} className="bg-[#00473f] px-4 py-2 text-sm font-semibold text-white">Record medication</button></div>}</div>
    {error && <p role="alert" className="border-l-4 border-[#da1e28] bg-[#fff1f1] p-3 text-sm text-[#a2191f]">{error}</p>}
    {patient && <div className="overflow-x-auto border border-[#d8d8d8] bg-white"><table className="w-full min-w-[700px] text-left"><thead><tr className="border-b bg-[#f4f4f4] text-[11px] uppercase text-[#525252]"><th className="px-4 py-3">Medication</th><th className="py-3">Reported instructions</th><th className="py-3">Source</th><th className="py-3">Status</th><th className="px-4 py-3">Action</th></tr></thead><tbody>{records?.content.length ? records.content.map((item) => <tr key={item.id} className="border-b"><td className="px-4 py-3 text-sm">{item.medicationName}<div className="text-xs text-[#525252]">{item.strength}</div></td><td className="py-3 text-sm">{item.reportedInstructions ?? "Not recorded"}</td><td className="py-3 text-xs">{item.source.replaceAll("_", " ")}</td><td className="py-3 text-xs font-semibold">{item.status}</td><td className="px-4 py-3">{item.status === "ACTIVE" && <button className="text-xs text-[#a2191f]" onClick={() => void stop(item)}>Stop record</button>}</td></tr>) : <tr><td colSpan={5} className="p-8 text-center text-sm text-[#525252]">{records ? "No medication records." : "Loading records…"}</td></tr>}</tbody></table></div>}
    {addOpen && patient && <MedicationForm patient={patient} onClose={() => setAddOpen(false)} onCreated={async () => { setAddOpen(false); await load(); }} />}
  </section>;
}

function MedicationForm({ patient, onClose, onCreated }: { patient: Patient; onClose: () => void; onCreated: () => Promise<void> }) {
  const [medicationName, setMedicationName] = useState("");
  const [strength, setStrength] = useState("");
  const [reportedInstructions, setReportedInstructions] = useState("");
  const [source, setSource] = useState<"PATIENT_REPORTED" | "CLINICIAN_RECORDED">("PATIENT_REPORTED");
  const [error, setError] = useState<string | null>(null);
  async function submit(event: FormEvent) {
    event.preventDefault();
    try { await api.createMedicationRecord({ patientId: patient.id, medicationName, strength, reportedInstructions, source }); await onCreated(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Medication history could not be saved."); }
  }
  return <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="medication-title"><form onSubmit={submit} className="my-8 w-full max-w-lg space-y-4 bg-white p-6"><h2 id="medication-title" className="text-lg font-semibold">Record medication history</h2><p className="text-xs text-[#815000]">This records reported or reconciled history, not an instruction to take the medication.</p><label className="block text-xs font-semibold">Medication<input required maxLength={200} value={medicationName} onChange={(event) => setMedicationName(event.target.value)} className="mt-1 block w-full border px-3 py-2 text-sm" /></label><label className="block text-xs font-semibold">Strength<input maxLength={100} value={strength} onChange={(event) => setStrength(event.target.value)} className="mt-1 block w-full border px-3 py-2 text-sm" /></label><label className="block text-xs font-semibold">Reported use<input maxLength={1000} value={reportedInstructions} onChange={(event) => setReportedInstructions(event.target.value)} className="mt-1 block w-full border px-3 py-2 text-sm" /></label><label className="block text-xs font-semibold">Source<select value={source} onChange={(event) => setSource(event.target.value as typeof source)} className="mt-1 block w-full border px-3 py-2 text-sm"><option value="PATIENT_REPORTED">Patient reported</option><option value="CLINICIAN_RECORDED">Clinician reconciled</option></select></label>{error && <p role="alert" className="text-sm text-[#a2191f]">{error}</p>}<div className="flex justify-end gap-2"><button type="button" onClick={onClose} className="border px-4 py-2 text-sm">Close</button><button className="bg-[#00473f] px-4 py-2 text-sm font-semibold text-white">Save history</button></div></form></div>;
}

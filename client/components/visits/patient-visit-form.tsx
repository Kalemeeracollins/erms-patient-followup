"use client";

import { useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import type { Patient, Visit, VisitRequest } from "@/lib/types";

export function PatientVisitForm({
  patient,
  presentation,
  onCancel,
  onSaved,
}: {
  patient: Patient;
  presentation: "page" | "dialog";
  onCancel?: () => void;
  onSaved: (visit: Visit) => Promise<void>;
}) {
  const [form, setForm] = useState<VisitRequest>({
    patientId: patient.id,
    visitDate: "",
    reasonForVisit: "",
    diagnosis: "",
    treatment: "",
    notes: "",
    followUpRequired: false,
    nextReviewDate: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function update<K extends keyof VisitRequest>(field: K, value: VisitRequest[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const savedVisit = await api.createVisit({
        ...form,
        patientId: patient.id,
        nextReviewDate: form.followUpRequired ? form.nextReviewDate : undefined,
      });
      await onSaved(savedVisit);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Patient visit could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  const fields = (
    <>
      <label className="block text-xs font-semibold">
        Visit date
        <input
          required
          type="date"
          value={form.visitDate}
          onChange={(event) => update("visitDate", event.target.value)}
          className="mt-1 block w-full border border-[#8d8d8d] px-3 py-2 text-sm"
        />
      </label>
      <label className="block text-xs font-semibold">
        Reason for visit
        <input
          maxLength={1000}
          value={form.reasonForVisit ?? ""}
          onChange={(event) => update("reasonForVisit", event.target.value)}
          className="mt-1 block w-full border border-[#8d8d8d] px-3 py-2 text-sm"
        />
      </label>
      <label className="block text-xs font-semibold">
        Diagnosis recorded
        <textarea
          value={form.diagnosis ?? ""}
          onChange={(event) => update("diagnosis", event.target.value)}
          rows={2}
          className="mt-1 block w-full border border-[#8d8d8d] px-3 py-2 text-sm"
        />
      </label>
      <label className="block text-xs font-semibold">
        Treatment or procedure recorded
        <textarea
          value={form.treatment ?? ""}
          onChange={(event) => update("treatment", event.target.value)}
          rows={2}
          className="mt-1 block w-full border border-[#8d8d8d] px-3 py-2 text-sm"
        />
      </label>
      <label className="block text-xs font-semibold">
        Additional notes
        <textarea
          value={form.notes ?? ""}
          onChange={(event) => update("notes", event.target.value)}
          rows={3}
          className="mt-1 block w-full border border-[#8d8d8d] px-3 py-2 text-sm"
        />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={Boolean(form.followUpRequired)}
          onChange={(event) => {
            update("followUpRequired", event.target.checked);
            if (!event.target.checked) update("nextReviewDate", "");
          }}
        />
        Schedule a follow-up for this visit
      </label>
      {form.followUpRequired && (
        <label className="block text-xs font-semibold">
          Follow-up review date
          <input
            required
            type="date"
            value={form.nextReviewDate ?? ""}
            onChange={(event) => update("nextReviewDate", event.target.value)}
            className="mt-1 block w-full border border-[#8d8d8d] px-3 py-2 text-sm"
          />
        </label>
      )}
    </>
  );

  if (presentation === "dialog") {
    return (
      <div
        className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="visit-title"
      >
        <form onSubmit={submit} className="my-8 w-full max-w-2xl space-y-4 bg-white p-6">
          <h2 id="visit-title" className="text-lg font-semibold">Record patient visit</h2>
          <PatientSummary patient={patient} />
          {fields}
          {error && <p role="alert" className="text-sm text-[#a2191f]">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onCancel} className="border px-4 py-2 text-sm">Close</button>
            <button disabled={saving} className="bg-[#00473f] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
              {saving ? "Saving…" : "Save patient visit"}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5 border border-[#d8d8d8] bg-white p-5 sm:p-7">
      <PatientSummary patient={patient} />
      <div className="grid gap-4 md:grid-cols-2">
        {fields}
      </div>
      {error && <p role="alert" className="border-l-4 border-[#da1e28] bg-[#fff1f1] p-3 text-sm text-[#a2191f]">{error}</p>}
      <div className="flex flex-wrap justify-end gap-2 border-t border-[#e0e0e0] pt-4">
        {onCancel && <button type="button" onClick={onCancel} className="border border-[#8d8d8d] px-4 py-2 text-sm">Change patient</button>}
        <button disabled={saving} className="bg-[#00473f] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
          {saving ? "Saving…" : "Save patient visit"}
        </button>
      </div>
    </form>
  );
}

function PatientSummary({ patient }: { patient: Patient }) {
  return (
    <div className="border-b border-[#e0e0e0] pb-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-[#525252]">Selected patient</p>
        <p className="mt-1 text-sm font-semibold">{patient.fullName}</p>
        <p className="text-xs text-[#525252]">{patient.patientNumber}</p>
      </div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api, ApiRequestError } from "@/lib/api";
import type { Appointment, AppointmentRequest, AppointmentStatus, PageResult, Patient } from "@/lib/types";

function localDate(value: Date) {
  return new Date(value.getTime() - value.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

function localDateTime(value: string) {
  return new Intl.DateTimeFormat("en-UG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Kampala",
  }).format(new Date(value));
}

export function AppointmentsPage() {
  const [from, setFrom] = useState(localDate(new Date()));
  const [to, setTo] = useState(localDate(new Date(new Date().getTime() + 14 * 86_400_000)));
  const [page, setPage] = useState<PageResult<Appointment> | null>(null);
  const [pageNumber, setPageNumber] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const start = new Date(`${from}T00:00:00`);
      const end = new Date(`${to}T23:59:59.999`);
      setPage(await api.appointments(start.toISOString(), end.toISOString(), pageNumber));
    } catch (cause) {
      setError(cause instanceof ApiRequestError ? cause.message : "Appointments could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [from, pageNumber, to]);

  useEffect(() => {
    let active = true;
    const start = new Date(`${from}T00:00:00`);
    const end = new Date(`${to}T23:59:59.999`);
    api.appointments(start.toISOString(), end.toISOString(), pageNumber)
      .then((result) => { if (active) { setPage(result); setError(null); } })
      .catch((cause) => { if (active) setError(cause instanceof ApiRequestError ? cause.message : "Appointments could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [from, pageNumber, to]);

  async function changeStatus(appointment: Appointment, status: AppointmentStatus) {
    setError(null);
    setNotice(null);
    try {
      await api.updateAppointmentStatus(appointment.id, status);
      setNotice(`Appointment for ${appointment.patientName} updated.`);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Appointment could not be updated.");
    }
  }

  async function created(appointment: Appointment) {
    setCreateOpen(false);
    setNotice(`Appointment for ${appointment.patientName} scheduled.`);
    await load();
  }

  return (
    <section className="border border-[#d8d8d8] bg-white">
      <div className="flex flex-col gap-4 border-b border-[#e0e0e0] p-5 md:flex-row md:items-end md:justify-between">
        <div><h2 className="text-base font-semibold text-[#161616]">Appointment schedule</h2><p className="mt-1 text-xs text-[#525252]">{page?.totalElements ?? 0} appointments in range</p></div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-xs font-semibold text-[#393939]">From<input className="mt-1 block h-10 border border-[#8d8d8d] px-3 text-sm" type="date" value={from} onChange={(event) => { setLoading(true); setPageNumber(0); setFrom(event.target.value); }} /></label>
          <label className="text-xs font-semibold text-[#393939]">Through<input className="mt-1 block h-10 border border-[#8d8d8d] px-3 text-sm" type="date" value={to} onChange={(event) => { setLoading(true); setPageNumber(0); setTo(event.target.value); }} /></label>
          <button type="button" onClick={() => setCreateOpen(true)} className="h-10 bg-[#00473f] px-4 text-sm font-semibold text-white hover:bg-[#003b35]">Schedule appointment</button>
        </div>
      </div>
      {notice && <p role="status" className="m-5 border-l-4 border-[#51a351] bg-[#defbe6] px-4 py-3 text-sm text-[#0e6027]">{notice}</p>}
      {error && <p role="alert" className="m-5 border-l-4 border-[#da1e28] bg-[#fff1f1] px-4 py-3 text-sm text-[#a2191f]">{error}</p>}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left">
          <thead><tr className="border-b border-[#e0e0e0] bg-[#f4f4f4] text-[11px] uppercase text-[#525252]"><th className="px-5 py-3">Patient</th><th className="py-3">Time (Kampala)</th><th className="py-3">Clinician</th><th className="py-3">Reason</th><th className="py-3">Status</th><th className="px-5 py-3">Actions</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={6} className="p-8 text-center text-sm text-[#525252]">Loading appointments…</td></tr>
              : page?.content.length ? page.content.map((appointment) => <tr key={appointment.id} className="border-b border-[#e0e0e0]">
                <td className="px-5 py-4"><p className="text-sm font-semibold">{appointment.patientName}</p><p className="text-xs text-[#525252]">Patient #{appointment.patientId}</p></td>
                <td className="text-sm">{localDateTime(appointment.scheduledAt)}</td>
                <td className="text-sm">{appointment.clinicianName ?? "Unassigned"}</td>
                <td className="text-sm">{appointment.reason}</td>
                <td className="text-xs font-semibold">{appointment.status.replaceAll("_", " ")}</td>
                <td className="px-5">{appointment.status === "SCHEDULED" && <button className="text-xs font-semibold text-[#0f62fe]" onClick={() => void changeStatus(appointment, "CONFIRMED")}>Confirm</button>}
                  {appointment.status === "CONFIRMED" && <div className="flex gap-2"><button className="text-xs font-semibold text-[#0f62fe]" onClick={() => void changeStatus(appointment, "CHECKED_IN")}>Check in</button><button className="text-xs text-[#a2191f]" onClick={() => void changeStatus(appointment, "CANCELLED")}>Cancel</button></div>}
                  {appointment.status === "CHECKED_IN" && <button className="text-xs font-semibold text-[#0f62fe]" onClick={() => void changeStatus(appointment, "COMPLETED")}>Complete</button>}
                </td>
              </tr>) : <tr><td colSpan={6} className="p-12 text-center text-sm text-[#525252]">No appointments in this date range.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-[#e0e0e0] p-4 text-xs text-[#525252]">
        <span>Page {(page?.number ?? 0) + 1} of {Math.max(page?.totalPages ?? 0, 1)}</span>
        <div className="flex gap-2"><button disabled={!page || page.first} onClick={() => { setLoading(true); setPageNumber((value) => Math.max(0, value - 1)); }} className="border border-[#8d8d8d] px-3 py-2 disabled:opacity-40">Previous</button><button disabled={!page || page.last} onClick={() => { setLoading(true); setPageNumber((value) => value + 1); }} className="border border-[#8d8d8d] px-3 py-2 disabled:opacity-40">Next</button></div>
      </div>
      {createOpen && <AppointmentForm onClose={() => setCreateOpen(false)} onCreated={created} />}
    </section>
  );
}

function AppointmentForm({ onClose, onCreated }: { onClose: () => void; onCreated: (appointment: Appointment) => void }) {
  const [keyword, setKeyword] = useState("");
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [form, setForm] = useState({ patientId: "", clinicianId: "", scheduledAt: "", durationMinutes: 30, reason: "" });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [minScheduledAt] = useState(() => {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
  });

  async function findPatients() {
    setError(null);
    try {
      const results = await api.searchPatients(keyword);
      setPatients(results.content);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Patient search failed.");
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!patient) { setError("Search and select a patient first."); return; }
    setSaving(true);
    setError(null);
    try {
      const payload: AppointmentRequest = {
        patientId: Number(form.patientId),
        clinicianId: form.clinicianId ? Number(form.clinicianId) : undefined,
        scheduledAt: new Date(form.scheduledAt).toISOString(),
        durationMinutes: Number(form.durationMinutes),
        reason: form.reason,
      };
      onCreated(await api.createAppointment(payload));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Appointment could not be scheduled.");
    } finally {
      setSaving(false);
    }
  }

  return <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#161616]/60 p-4" role="dialog" aria-modal="true" aria-labelledby="appointment-title">
    <form onSubmit={submit} className="my-8 w-full max-w-xl space-y-4 border border-[#d8d8d8] bg-white p-6">
      <h2 id="appointment-title" className="text-xl font-semibold">Schedule appointment</h2>
      <div className="flex gap-2">
        <input aria-label="Search patients" value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="Search patient name, number, or phone" className="min-w-0 flex-1 border border-[#8d8d8d] px-3 py-2" />
        <button type="button" onClick={() => void findPatients()} className="bg-[#f4f4f4] px-3 text-sm font-semibold">Search</button>
      </div>
      {patients.length > 0 && <select aria-label="Select patient" value={form.patientId} onChange={(event) => { const selected = patients.find((item) => item.id === Number(event.target.value)) ?? null; setPatient(selected); setForm((value) => ({ ...value, patientId: event.target.value })); }} className="w-full border border-[#8d8d8d] px-3 py-2"><option value="">Select patient</option>{patients.map((item) => <option key={item.id} value={item.id}>{item.patientNumber} — {item.fullName}</option>)}</select>}
      {patient && <p className="text-sm text-[#0e6027]">Selected: {patient.fullName} ({patient.patientNumber})</p>}
      <label className="block text-xs font-semibold">Appointment date and time<input required type="datetime-local" value={form.scheduledAt} min={minScheduledAt} onChange={(event) => setForm((value) => ({ ...value, scheduledAt: event.target.value }))} className="mt-1 block w-full border border-[#8d8d8d] px-3 py-2 text-sm" /></label>
      <label className="block text-xs font-semibold">Duration in minutes<input required type="number" min={15} max={240} step={15} value={form.durationMinutes} onChange={(event) => setForm((value) => ({ ...value, durationMinutes: Number(event.target.value) }))} className="mt-1 block w-full border border-[#8d8d8d] px-3 py-2 text-sm" /></label>
      <label className="block text-xs font-semibold">Clinician user ID (optional)<input type="number" min={1} value={form.clinicianId} onChange={(event) => setForm((value) => ({ ...value, clinicianId: event.target.value }))} className="mt-1 block w-full border border-[#8d8d8d] px-3 py-2 text-sm" /></label>
      <label className="block text-xs font-semibold">Reason<input required maxLength={200} value={form.reason} onChange={(event) => setForm((value) => ({ ...value, reason: event.target.value }))} className="mt-1 block w-full border border-[#8d8d8d] px-3 py-2 text-sm" /></label>
      {error && <p role="alert" className="text-sm text-[#a2191f]">{error}</p>}
      <p className="text-xs text-[#525252]">Times are entered in your browser’s local time and displayed as Africa/Kampala. Patient self-service confirmation is not enabled; authorized staff manage status.</p>
      <div className="flex justify-end gap-2"><button type="button" onClick={onClose} className="border border-[#8d8d8d] px-4 py-2 text-sm">Close</button><button disabled={saving} className="bg-[#00473f] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Saving…" : "Schedule"}</button></div>
    </form>
  </div>;
}

"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { api, ApiRequestError } from "@/lib/api";
import type { PageResult, Patient, PatientRequest } from "@/lib/types";
import { Icon } from "@/components/icons";

const emptyForm: PatientRequest = { firstName: "", lastName: "", phoneNumber: "" };

export function PatientsPage() {
  const [page, setPage] = useState<PageResult<Patient> | null>(null);
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [status, setStatus] = useState("ALL");
  const [pageNumber, setPageNumber] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<Patient | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedQuery(query.trim()), 250);
    return () => window.clearTimeout(timeout);
  }, [query]);

  useEffect(() => {
    let active = true;
    api.searchPatients(debouncedQuery, pageNumber, 25)
      .then((result) => { if (active) setPage(result); })
      .catch((cause: Error) => { if (active) setError(cause.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [debouncedQuery, pageNumber]);

  const filtered = useMemo(() => {
    if (!page) return [];
    if (status === "ACTIVE") return page.content.filter((patient) => patient.active);
    if (status === "INACTIVE") return page.content.filter((patient) => !patient.active);
    if (status === "DECEASED") return page.content.filter((patient) => patient.deceased);
    return page.content;
  }, [page, status]);

  function handleCreated(patient: Patient) {
    setCreateOpen(false);
    setSelected(patient);
  }

  function handleUpdated(patient: Patient) {
    setSelected(patient);
    setPage((current) => current ? { ...current, content: current.content.map((item) => item.id === patient.id ? patient : item) } : current);
  }

  return <>
    <section className="overflow-hidden border border-[#d8d8d8] bg-white">
      <div className="flex flex-col gap-4 border-b border-[#e0e0e0] p-5 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <h2 className="text-base font-semibold text-[#161616]">Patient registry</h2>
          <p className="mt-1 text-xs text-[#525252]">{loading ? "Searching records…" : `${page?.totalElements ?? 0} matched records`}</p>
        </div>
        <div className="flex flex-col gap-2 md:flex-row">
          <label className="flex h-11 w-full items-center gap-2 border border-[#8d8d8d] bg-white px-3 text-[#525252] md:w-80">
            <Icon name="search" size={16} />
            <span className="sr-only">Search patients</span>
            <input value={query} onChange={(event) => { setQuery(event.target.value); setPageNumber(0); setLoading(true); setError(null); }} placeholder="Name, ID, phone, email or national ID" className="w-full border-0 bg-transparent p-0 text-sm text-[#161616] outline-none placeholder:text-[#6f6f6f]" />
            {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="text-[#525252]"><Icon name="close" size={16} /></button>}
          </label>
          <label className="sr-only" htmlFor="patient-status">Filter status</label>
          <select id="patient-status" value={status} onChange={(event) => setStatus(event.target.value)} className="h-11 border-[#8d8d8d] bg-white px-3 text-sm">
            <option value="ALL">All statuses</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option><option value="DECEASED">Deceased</option>
          </select>
          <button type="button" onClick={() => setCreateOpen(true)} className="inline-flex h-11 items-center justify-center gap-2 bg-[#0f62fe] px-4 text-sm font-semibold text-white hover:bg-[#0353e9]">
            <Icon name="plus" size={17} /> Register patient
          </button>
        </div>
      </div>

      {error && <div className="m-5 border-l-4 border-[#da1e28] bg-[#fff1f1] px-4 py-3 text-sm" role="alert">
        <p className="font-semibold">Unable to load patients</p><p className="mt-1 text-[#525252]">{error}</p>
      </div>}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left">
          <thead><tr className="border-b border-[#e0e0e0] bg-[#f4f4f4] text-[11px] font-semibold uppercase tracking-wider text-[#525252]"><th className="px-5 py-3">Patient</th><th className="py-3">Patient ID</th><th className="py-3">Date of birth</th><th className="py-3">Contact</th><th className="py-3">Status</th><th className="px-5 py-3 text-right">Action</th></tr></thead>
          <tbody>
            {loading ? <LoadingRows /> : filtered.length ? filtered.map((patient) => <tr key={patient.id} onClick={() => setSelected(patient)} className="cursor-pointer border-b border-[#e0e0e0] transition hover:bg-[#f4f8fa]">
              <td className="px-5 py-4"><p className="text-sm font-semibold text-[#161616]">{patient.fullName}</p><p className="mt-1 text-xs text-[#525252]">{patient.gender ?? "Gender not recorded"}{patient.age !== null ? ` · ${patient.age} years` : ""}</p></td>
              <td className="font-mono text-xs text-[#393939]">{patient.patientNumber}</td>
              <td className="text-sm text-[#393939]">{patient.dateOfBirth ?? "Not recorded"}</td>
              <td className="text-sm text-[#393939]"><p>{patient.phoneNumber}</p>{patient.email && <p className="mt-1 text-xs text-[#525252]">{patient.email}</p>}</td>
              <td><span className={`inline-flex px-2 py-1 text-xs font-semibold ${patient.deceased ? "bg-[#e0e0e0] text-[#525252]" : patient.active ? "bg-[#defbe6] text-[#0e6027]" : "bg-[#e0e0e0] text-[#525252]"}`}>{patient.deceased ? "Deceased" : patient.active ? "Active" : "Inactive"}</span></td>
              <td className="px-5 py-4 text-right"><button type="button" onClick={(event) => { event.stopPropagation(); setSelected(patient); }} className="inline-flex items-center gap-1 text-sm font-semibold text-[#0f62fe] hover:underline">Open <Icon name="arrow" size={14} /></button></td>
            </tr>) : <tr><td colSpan={6} className="px-5 py-16 text-center text-sm text-[#525252]">{query ? "No patients match your search." : "No patient records available."}</td></tr>}
          </tbody>
        </table>
      </div>

      {page && page.totalPages > 1 && <div className="flex items-center justify-between border-t border-[#e0e0e0] px-5 py-4 text-sm">
        <span className="text-xs text-[#525252]">Page {page.number + 1} of {page.totalPages}</span>
        <div className="flex gap-2"><button disabled={page.first} onClick={() => setPageNumber((value) => value - 1)} className="border border-[#8d8d8d] px-3 py-2 disabled:opacity-40">Previous</button><button disabled={page.last} onClick={() => setPageNumber((value) => value + 1)} className="border border-[#8d8d8d] px-3 py-2 disabled:opacity-40">Next</button></div>
      </div>}
    </section>

    {createOpen && <PatientForm mode="create" onClose={() => setCreateOpen(false)} onSaved={handleCreated} />}
    {selected && <PatientForm mode="edit" patient={selected} onClose={() => setSelected(null)} onSaved={handleUpdated} />}
  </>;
}

function PatientForm({ mode, patient, onClose, onSaved }: { mode: "create" | "edit"; patient?: Patient; onClose: () => void; onSaved: (patient: Patient) => void }) {
  const [form, setForm] = useState<PatientRequest>(() => {
    if (mode !== "edit" || !patient) return emptyForm;
    return {
      firstName: patient.fullName.split(" ")[0] || "",
      lastName: patient.fullName.split(" ").slice(1).join(" ") || "",
      gender: (patient.gender as PatientRequest["gender"]) ?? undefined,
      dateOfBirth: patient.dateOfBirth ?? undefined,
      phoneNumber: patient.phoneNumber,
      alternativePhoneNumber: patient.alternativePhoneNumber ?? undefined,
      email: patient.email ?? undefined,
      address: patient.address ?? undefined,
      occupation: patient.occupation ?? undefined,
      nationalId: patient.nationalId ?? undefined,
      emergencyContactName: patient.emergencyContactName ?? undefined,
      emergencyContactPhone: patient.emergencyContactPhone ?? undefined,
      allergies: patient.allergies ?? undefined,
      bloodGroup: patient.bloodGroup ?? undefined,
    };
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function update(field: keyof PatientRequest, value: string) { setForm((current) => ({ ...current, [field]: value || undefined })); }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true); setError(null);
    try {
      const saved = mode === "create" ? await api.createPatient(form) : await api.updatePatient(patient!.id, form);
      onSaved(saved);
    } catch (cause) {
      setError(cause instanceof ApiRequestError && cause.status === 403 ? "Your account does not have permission to change patient records." : cause instanceof Error ? cause.message : "Patient could not be saved.");
    } finally { setSubmitting(false); }
  }

  return <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#161616]/60 p-4 sm:p-8" role="dialog" aria-modal="true">
    <form onSubmit={submit} className="my-4 w-full max-w-4xl border border-[#d8d8d8] bg-white shadow-2xl sm:my-8">
      <div className="flex items-start justify-between border-b border-[#e0e0e0] bg-[#f4f4f4] px-6 py-5"><div><p className="text-xs font-semibold uppercase tracking-wider text-[#525252]">{mode === "create" ? "Patient registration" : `Patient ${patient?.patientNumber}`}</p><h2 className="mt-1 text-xl font-semibold text-[#161616]">{mode === "create" ? "Register a patient" : "Patient details"}</h2></div><button type="button" onClick={onClose} className="p-2 text-[#525252] hover:bg-[#e0e0e0]" aria-label="Close"><Icon name="close" size={20} /></button></div>
      <div className="grid gap-5 px-6 py-6 md:grid-cols-2">
        {error && <div className="md:col-span-2 border-l-4 border-[#da1e28] bg-[#fff1f1] px-4 py-3 text-sm">{error}</div>}
        <Field label="First name" required><input required value={form.firstName} onChange={(event) => update("firstName", event.target.value)} /></Field>
        <Field label="Last name" required><input required value={form.lastName} onChange={(event) => update("lastName", event.target.value)} /></Field>
        <Field label="Date of birth"><input type="date" value={form.dateOfBirth ?? ""} onChange={(event) => update("dateOfBirth", event.target.value)} /></Field>
        <Field label="Gender"><select value={form.gender ?? ""} onChange={(event) => update("gender", event.target.value)}><option value="">Select gender</option><option value="MALE">Male</option><option value="FEMALE">Female</option><option value="OTHER">Other</option></select></Field>
        <Field label="Phone number" required><input required value={form.phoneNumber} onChange={(event) => update("phoneNumber", event.target.value)} /></Field>
        <Field label="Alternative phone"><input value={form.alternativePhoneNumber ?? ""} onChange={(event) => update("alternativePhoneNumber", event.target.value)} /></Field>
        <Field label="Email"><input type="email" value={form.email ?? ""} onChange={(event) => update("email", event.target.value)} /></Field>
        <Field label="National ID"><input value={form.nationalId ?? ""} onChange={(event) => update("nationalId", event.target.value)} /></Field>
        <Field label="Address"><input value={form.address ?? ""} onChange={(event) => update("address", event.target.value)} /></Field>
        <Field label="Occupation"><input value={form.occupation ?? ""} onChange={(event) => update("occupation", event.target.value)} /></Field>
        <Field label="Emergency contact"><input value={form.emergencyContactName ?? ""} onChange={(event) => update("emergencyContactName", event.target.value)} /></Field>
        <Field label="Emergency phone"><input value={form.emergencyContactPhone ?? ""} onChange={(event) => update("emergencyContactPhone", event.target.value)} /></Field>
        <Field label="Blood group"><input value={form.bloodGroup ?? ""} onChange={(event) => update("bloodGroup", event.target.value)} /></Field>
        <Field label="Allergies"><input value={form.allergies ?? ""} onChange={(event) => update("allergies", event.target.value)} /></Field>
      </div>
      <div className="flex justify-end gap-3 border-t border-[#e0e0e0] px-6 py-4"><button type="button" onClick={onClose} className="border border-[#8d8d8d] px-4 py-2 text-sm font-semibold">Cancel</button><button disabled={submitting} className="bg-[#0f62fe] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{submitting ? "Saving…" : mode === "create" ? "Register patient" : "Save changes"}</button></div>
    </form>
  </div>;
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) { return <label className="block text-sm text-[#161616]"><span className="mb-2 block text-xs font-semibold text-[#393939]">{label}{required && <span className="ml-1 text-[#da1e28]">*</span>}</span>{children}</label>; }
function LoadingRows() { return <>{[1, 2, 3, 4, 5].map((row) => <tr key={row} className="border-b border-[#e0e0e0]"><td colSpan={6} className="px-5 py-5"><span className="block h-5 w-full animate-pulse bg-[#e0e0e0]" /></td></tr>)}</>; }

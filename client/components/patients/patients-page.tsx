"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";
import type { Patient } from "@/lib/types";
import { Icon } from "@/components/icons";

export function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { api.patients().then(setPatients).catch((cause: Error) => setError(cause.message)); }, []);
  const filtered = useMemo(() => patients.filter((patient) => `${patient.fullName} ${patient.patientNumber} ${patient.phoneNumber}`.toLowerCase().includes(query.toLowerCase())), [patients, query]);
  return <div className="rounded-2xl border border-[#dce8f0] bg-white shadow-[0_4px_18px_rgba(28,64,84,0.03)]"><div className="flex flex-col justify-between gap-4 border-b border-[#edf2f5] p-5 sm:flex-row sm:items-center sm:p-6"><div><h2 className="text-base font-bold text-[#12344d]">Patient registry</h2><p className="mt-1 text-xs text-[#89a0ae]">{patients.length ? `${patients.length} records` : "Live records from the hospital database"}</p></div><label className="flex h-10 w-full items-center gap-2 rounded-xl border border-[#dce8f0] px-3 text-[#89a0ae] sm:w-64"><Icon name="search" size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search patients" className="w-full bg-transparent text-sm text-[#12344d] outline-none placeholder:text-[#a8b8c1]" /></label></div><div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left"><thead><tr className="border-b border-[#edf2f5] text-[10px] font-bold uppercase tracking-[0.14em] text-[#9aadb8]"><th className="px-6 py-3">Patient</th><th className="py-3">Patient number</th><th className="py-3">Contact</th><th className="py-3">Status</th></tr></thead><tbody>{error ? <tr><td colSpan={4} className="px-6 py-12 text-center text-sm text-[#c45442]">{error}</td></tr> : filtered.length ? filtered.map((patient) => <tr key={patient.id} className="border-b border-[#f0f4f6] last:border-0"><td className="px-6 py-4"><p className="text-sm font-bold text-[#294b61]">{patient.fullName}</p><p className="mt-1 text-[11px] text-[#96aab6]">{patient.gender ?? "Patient"}{patient.age ? ` · ${patient.age} years` : ""}</p></td><td className="text-sm font-semibold text-[#587589]">{patient.patientNumber}</td><td className="text-sm text-[#637f90]">{patient.phoneNumber}</td><td><span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${patient.active ? "bg-[#e5f7ef] text-[#20845a]" : "bg-[#f0f3f5] text-[#667d8c]"}`}>{patient.active ? "Active" : "Inactive"}</span></td></tr>) : <tr><td colSpan={4} className="px-6 py-14 text-center text-sm text-[#89a0ae]">No patient records available. Sign in to load live data.</td></tr>}</tbody></table></div></div>;
}

"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import type { Patient } from "@/lib/types";

export function PatientLookup({ onSelect }: { onSelect: (patient: Patient) => void }) {
  const [query, setQuery] = useState("");
  const [patients, setPatients] = useState<Patient[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function search() {
    setError(null);
    try {
      setPatients((await api.searchPatients(query)).content);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Patient search failed.");
    }
  }

  return <div className="space-y-2">
    <div className="flex gap-2"><input aria-label="Search patients" value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); void search(); } }} placeholder="Search patient name, number, or phone" className="min-w-0 flex-1 border border-[#8d8d8d] px-3 py-2 text-sm" /><button type="button" onClick={() => void search()} className="border border-[#8d8d8d] px-3 text-sm">Search</button></div>
    {error && <p role="alert" className="text-xs text-[#a2191f]">{error}</p>}
    {patients.length > 0 && <div className="max-h-40 overflow-auto border border-[#d8d8d8]">{patients.map((patient) => <button key={patient.id} type="button" onClick={() => { onSelect(patient); setPatients([]); }} className="block w-full border-b border-[#e0e0e0] px-3 py-2 text-left text-sm hover:bg-[#f4f4f4]">{patient.patientNumber} — {patient.fullName} · {patient.phoneNumber}</button>)}</div>}
  </div>;
}

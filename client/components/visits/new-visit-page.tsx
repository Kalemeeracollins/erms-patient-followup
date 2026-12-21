"use client";

import { useState } from "react";
import Link from "next/link";
import { PatientLookup } from "@/components/common/patient-lookup";
import { PatientVisitForm } from "@/components/visits/patient-visit-form";
import type { Patient, Visit } from "@/lib/types";

export function NewVisitPage() {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [savedVisit, setSavedVisit] = useState<Visit | null>(null);

  if (savedVisit) {
    return (
      <section className="max-w-3xl border border-[#a7f0ba] bg-white p-6 sm:p-8" role="status">
        <p className="text-sm font-semibold text-[#0e6027]">Patient visit recorded</p>
        <h2 className="mt-2 text-xl font-bold text-[#12344d]">{savedVisit.visitNumber}</h2>
        <p className="mt-2 text-sm text-[#525252]">
          The visit for {savedVisit.patientName} is saved and can now be selected when creating a follow-up.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/visits" className="bg-[#00473f] px-4 py-2 text-sm font-semibold text-white">
            View patient visits
          </Link>
          <button type="button" onClick={() => { setSavedVisit(null); setPatient(null); }} className="border border-[#8d8d8d] px-4 py-2 text-sm font-semibold">
            Record another visit
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-4xl space-y-5">
      <div className="border border-[#d8d8d8] bg-white p-5">
        <h2 className="font-semibold">Select patient</h2>
        <p className="mt-1 text-sm text-[#525252]">Search the patient record before documenting a visit.</p>
        <div className="mt-4">
          <PatientLookup onSelect={(selected) => setPatient(selected)} />
        </div>
      </div>
      {patient ? (
        <PatientVisitForm
          key={patient.id}
          patient={patient}
          presentation="page"
          onCancel={() => setPatient(null)}
          onSaved={async (visit) => setSavedVisit(visit)}
        />
      ) : (
        <p className="border border-dashed border-[#8d8d8d] bg-white p-6 text-center text-sm text-[#525252]">
          Select a patient to continue.
        </p>
      )}
    </section>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { PageResult, Patient, PatientDocument } from "@/lib/types";
import { PatientLookup } from "@/components/common/patient-lookup";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_TYPES = ["application/pdf", "image/png", "image/jpeg"];

function formatBytes(bytes: number) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function DocumentsPage() {
  const [patient, setPatient] = useState<Patient | null>(null);
  const [documents, setDocuments] = useState<PageResult<PatientDocument> | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!patient) { setDocuments(null); return; }
    setLoading(true);
    setError(null);
    try { setDocuments(await api.patientDocuments(patient.id)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Patient documents could not be loaded."); }
    finally { setLoading(false); }
  }, [patient]);
  useEffect(() => {
    let active = true;
    if (!patient) return;
    api.patientDocuments(patient.id)
      .then((result) => { if (active) { setDocuments(result); setError(null); } })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Patient documents could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [patient]);

  async function upload(file?: File) {
    if (!patient || !file) return;
    setError(null);
    setNotice(null);
    if (file.size < 1 || file.size > MAX_FILE_SIZE) { setError("Choose a non-empty file no larger than 10 MiB."); return; }
    if (!ACCEPTED_TYPES.includes(file.type)) { setError("Only PDF, PNG, and JPEG documents are supported."); return; }
    setUploading(true);
    try {
      await api.uploadPatientDocument(patient.id, file);
      setNotice("Document uploaded.");
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Document upload failed. Secure document storage may not be enabled.");
    } finally { setUploading(false); }
  }

  async function download(document: PatientDocument) {
    setError(null);
    try {
      const blob = await api.downloadPatientDocument(document.id);
      const url = URL.createObjectURL(blob);
      const link = window.document.createElement("a");
      link.href = url;
      link.download = document.originalFilename;
      link.click();
      URL.revokeObjectURL(url);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Document download failed."); }
  }

  return <section className="space-y-4">
    <div className="border border-[#f2d7a8] bg-[#fffaf0] p-4 text-sm text-[#815000]"><strong>Protected health information.</strong> Uploads are limited to PDF, PNG, and JPEG (10 MiB). Storage is disabled by default until an approved secure storage and malware-scanning design is configured.</div>
    <div className="border border-[#d8d8d8] bg-white p-5"><h2 className="mb-3 font-semibold">Find patient</h2><PatientLookup onSelect={(selected) => { setPatient(selected); setDocuments(null); setLoading(true); setNotice(null); setError(null); }} />{patient && <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><p className="text-sm font-semibold">{patient.fullName} · {patient.patientNumber}</p><label className={`cursor-pointer bg-[#00473f] px-4 py-2 text-sm font-semibold text-white ${uploading ? "pointer-events-none opacity-50" : ""}`}>{uploading ? "Uploading…" : "Upload document"}<input type="file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg" disabled={uploading} onChange={(event) => { void upload(event.target.files?.[0]); event.currentTarget.value = ""; }} className="sr-only" /></label></div>}</div>
    {notice && <p role="status" className="border-l-4 border-[#24a148] bg-[#defbe6] p-3 text-sm text-[#0e6027]">{notice}</p>}
    {error && <p role="alert" className="border-l-4 border-[#da1e28] bg-[#fff1f1] p-3 text-sm text-[#a2191f]">{error}</p>}
    {patient && <div className="overflow-x-auto border border-[#d8d8d8] bg-white"><table className="w-full min-w-[700px] text-left"><thead><tr className="border-b bg-[#f4f4f4] text-[11px] uppercase text-[#525252]"><th className="px-4 py-3">Document</th><th className="py-3">Type / size</th><th className="py-3">Uploaded by</th><th className="py-3">Date</th><th className="px-4 py-3">Action</th></tr></thead><tbody>{loading ? <tr><td colSpan={5} className="p-8 text-center text-sm">Loading documents…</td></tr> : documents?.content.length ? documents.content.map((item) => <tr key={item.id} className="border-b"><td className="px-4 py-3 text-sm font-medium">{item.originalFilename}</td><td className="py-3 text-xs">{item.contentType}<div className="text-[#525252]">{formatBytes(item.fileSize)}</div></td><td className="py-3 text-sm">{item.uploadedBy}</td><td className="py-3 text-xs">{new Date(item.createdAt).toLocaleString()}</td><td className="px-4 py-3"><button onClick={() => void download(item)} className="text-xs font-semibold text-[#0f62fe]">Download</button></td></tr>) : <tr><td colSpan={5} className="p-8 text-center text-sm text-[#525252]">{documents ? "No documents recorded." : "Document list is unavailable."}</td></tr>}</tbody></table></div>}
  </section>;
}

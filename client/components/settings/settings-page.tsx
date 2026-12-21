"use client";

import { useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import type { SystemSettings } from "@/lib/types";

const defaults: SystemSettings = {
  id: 1,
  hospitalName: "Hospital",
  shortName: "Careflow",
  address: "",
  phone: "",
  email: "",
  timeZone: "Africa/Kampala",
  currency: "UGX",
  primaryColor: "#0e7490",
};

export function SettingsPage() {
  const [form, setForm] = useState<SystemSettings>(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api.systemSettings()
      .then((settings) => { if (active) setForm(settings); })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Settings could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  function update(field: keyof SystemSettings, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true); setMessage(null); setError(null);
    try {
      const saved = await api.updateSystemSettings(form);
      setForm(saved);
      window.dispatchEvent(new Event("careflow-settings-change"));
      setMessage("Hospital settings saved successfully.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Settings could not be saved.");
    } finally { setSaving(false); }
  }

  if (loading) return <div className="border border-[#d8d8d8] bg-white p-8 text-sm text-[#525252]">Loading system settings…</div>;

  return <form onSubmit={submit} className="overflow-hidden border border-[#d8d8d8] bg-white">
    <div className="border-b border-[#e0e0e0] px-6 py-5"><h2 className="font-semibold text-[#161616]">Hospital profile</h2><p className="mt-1 text-xs text-[#525252]">These details personalize the workspace for your organization.</p></div>
    <div className="grid gap-5 px-6 py-6 md:grid-cols-2">
      {error && <div className="md:col-span-2 border-l-4 border-[#da1e28] bg-[#fff1f1] px-4 py-3 text-sm text-[#161616]" role="alert">{error}</div>}
      {message && <div className="md:col-span-2 border-l-4 border-[#24a148] bg-[#defbe6] px-4 py-3 text-sm text-[#0e6027]" role="status">{message}</div>}
      <Field label="Hospital name"><input required value={form.hospitalName} onChange={(event) => update("hospitalName", event.target.value)} /></Field>
      <Field label="Short name"><input required value={form.shortName} onChange={(event) => update("shortName", event.target.value)} /></Field>
      <Field label="Hospital address"><input value={form.address ?? ""} onChange={(event) => update("address", event.target.value)} /></Field>
      <Field label="Primary phone"><input value={form.phone ?? ""} onChange={(event) => update("phone", event.target.value)} /></Field>
      <Field label="Contact email"><input type="email" value={form.email ?? ""} onChange={(event) => update("email", event.target.value)} /></Field>
      <Field label="Time zone"><select value={form.timeZone} onChange={(event) => update("timeZone", event.target.value)}><option value="Africa/Kampala">Africa/Kampala</option><option value="Africa/Nairobi">Africa/Nairobi</option><option value="UTC">UTC</option><option value="Europe/London">Europe/London</option></select></Field>
      <Field label="Currency"><select value={form.currency} onChange={(event) => update("currency", event.target.value)}><option value="UGX">UGX - Ugandan shilling</option><option value="KES">KES - Kenyan shilling</option><option value="USD">USD - US dollar</option></select></Field>
      <Field label="Brand color"><div className="flex items-center gap-3"><input type="color" value={/^#[0-9a-f]{6}$/i.test(form.primaryColor) ? form.primaryColor : "#0e7490"} onChange={(event) => update("primaryColor", event.target.value)} className="h-11 w-16 p-1" /><input value={form.primaryColor} onChange={(event) => update("primaryColor", event.target.value)} /></div></Field>
    </div>
    <div className="flex justify-end border-t border-[#e0e0e0] px-6 py-4"><button disabled={saving} className="bg-[#0f62fe] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Saving…" : "Save system settings"}</button></div>
  </form>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-sm text-[#161616]"><span className="mb-2 block text-xs font-semibold text-[#393939]">{label}</span>{children}</label>;
}

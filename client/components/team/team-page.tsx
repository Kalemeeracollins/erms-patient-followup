"use client";

import { useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import type { CreateManagedUserRequest, ManagedUser, UserRole } from "@/lib/types";
import { useStoredUser } from "@/lib/session";

const roles: UserRole[] = ["ADMIN", "DOCTOR", "NURSE", "RECEPTIONIST"];

export function TeamPage() {
  const currentUser = useStoredUser();
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    if (currentUser?.role !== "ADMIN") return;
    let active = true;
    api.managedUsers()
      .then((result) => { if (active) { setUsers(result); setError(null); } })
      .catch((cause) => { if (active) setError(cause instanceof Error ? cause.message : "Care team could not be loaded."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [currentUser?.role]);

  if (currentUser?.role !== "ADMIN") {
    return <p role="alert" className="border-l-4 border-[#da1e28] bg-[#fff1f1] p-4 text-sm text-[#a2191f]">Administrator access is required to manage accounts.</p>;
  }

  function created(user: ManagedUser) {
    setUsers((existing) => [user, ...existing]);
    setCreateOpen(false);
    setNotice(`${user.fullName} was added as ${user.role.toLowerCase()}.`);
    setError(null);
  }

  return <section className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3 border border-[#d8d8d8] bg-white p-5"><div><h2 className="font-semibold">Hospital user accounts</h2><p className="mt-1 text-xs text-[#525252]">Assign each account only the access required for its responsibilities.</p></div><button onClick={() => setCreateOpen(true)} className="bg-[#00473f] px-4 py-2 text-sm font-semibold text-white">Add user</button></div>
    {notice && <p role="status" className="border-l-4 border-[#24a148] bg-[#defbe6] p-3 text-sm text-[#0e6027]">{notice}</p>}
    {error && <p role="alert" className="border-l-4 border-[#da1e28] bg-[#fff1f1] p-3 text-sm text-[#a2191f]">{error}</p>}
    <div className="overflow-x-auto border border-[#d8d8d8] bg-white"><table className="w-full min-w-[780px] text-left"><thead><tr className="border-b bg-[#f4f4f4] text-[11px] uppercase text-[#525252]"><th className="px-4 py-3">Staff member</th><th className="py-3">Username</th><th className="py-3">Email</th><th className="py-3">Role</th><th className="px-4 py-3">Status</th></tr></thead><tbody>{loading ? <tr><td colSpan={5} className="p-8 text-center text-sm">Loading accounts…</td></tr> : users.length ? users.map((user) => <tr key={user.id} className="border-b"><td className="px-4 py-3 text-sm font-medium">{user.fullName}</td><td className="py-3 text-sm">{user.username}</td><td className="py-3 text-sm">{user.email}</td><td className="py-3 text-xs font-semibold">{user.role}</td><td className="px-4 py-3"><span className={`text-xs font-semibold ${user.active ? "text-[#0e6027]" : "text-[#a2191f]"}`}>{user.active ? "Active" : "Inactive"}</span></td></tr>) : <tr><td colSpan={5} className="p-8 text-center text-sm text-[#525252]">No staff accounts found.</td></tr>}</tbody></table></div>
    {createOpen && <CreateUserForm onClose={() => setCreateOpen(false)} onCreated={created} />}
  </section>;
}

function CreateUserForm({ onClose, onCreated }: { onClose: () => void; onCreated: (user: ManagedUser) => void }) {
  const [form, setForm] = useState<CreateManagedUserRequest>({
    username: "", password: "", fullName: "", email: "", role: "RECEPTIONIST",
  });
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function update(field: keyof CreateManagedUserRequest, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (form.password !== confirmPassword) { setError("Passwords do not match."); return; }
    setSaving(true);
    setError(null);
    try { onCreated(await api.createManagedUser(form)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "User account could not be created."); }
    finally { setSaving(false); }
  }

  return <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-4" role="dialog" aria-modal="true" aria-labelledby="create-user-title"><form onSubmit={submit} className="my-8 w-full max-w-xl space-y-4 bg-white p-6"><h2 id="create-user-title" className="text-lg font-semibold">Add staff account</h2><label className="block text-xs font-semibold">Full name<input required maxLength={100} value={form.fullName} onChange={(event) => update("fullName", event.target.value)} className="mt-1 block w-full border px-3 py-2 text-sm" /></label><label className="block text-xs font-semibold">Username<input required minLength={3} maxLength={50} autoComplete="username" value={form.username} onChange={(event) => update("username", event.target.value)} className="mt-1 block w-full border px-3 py-2 text-sm" /></label><label className="block text-xs font-semibold">Email<input required type="email" autoComplete="email" value={form.email} onChange={(event) => update("email", event.target.value)} className="mt-1 block w-full border px-3 py-2 text-sm" /></label><label className="block text-xs font-semibold">Phone number (optional)<input type="tel" value={form.phoneNumber ?? ""} onChange={(event) => update("phoneNumber", event.target.value)} className="mt-1 block w-full border px-3 py-2 text-sm" /></label><label className="block text-xs font-semibold">Responsibility / role<select required value={form.role} onChange={(event) => update("role", event.target.value as UserRole)} className="mt-1 block w-full border px-3 py-2 text-sm">{roles.map((role) => <option key={role} value={role}>{role}</option>)}</select></label><label className="block text-xs font-semibold">Temporary password<input required type="password" minLength={12} maxLength={100} autoComplete="new-password" value={form.password} onChange={(event) => update("password", event.target.value)} className="mt-1 block w-full border px-3 py-2 text-sm" /><span className="mt-1 block font-normal text-[#525252]">At least 12 characters. Share credentials through an approved secure channel.</span></label><label className="block text-xs font-semibold">Confirm password<input required type="password" minLength={12} maxLength={100} autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="mt-1 block w-full border px-3 py-2 text-sm" /></label>{error && <p role="alert" className="text-sm text-[#a2191f]">{error}</p>}<div className="flex justify-end gap-2"><button type="button" onClick={onClose} className="border px-4 py-2 text-sm">Cancel</button><button disabled={saving} className="bg-[#00473f] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{saving ? "Creating…" : "Create account"}</button></div></form></div>;
}

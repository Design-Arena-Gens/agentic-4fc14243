"use client";
import { useEffect, useState } from 'react';
import { useDB, type StaffUser, createId } from '@/lib/db';
import { can } from '@/lib/permissions';

export default function SettingsPage() {
  const db = useDB();
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [currentRole, setCurrentRole] = useState<StaffUser['role']>('admin');
  const [form, setForm] = useState<Partial<StaffUser>>({ role: 'viewer' });

  useEffect(() => { db.staff.toArray().then(setUsers); }, [db]);

  async function add() {
    if (!form.name || !form.role) return;
    const u: StaffUser = { id: createId(), name: form.name!, role: form.role as any };
    await db.staff.add(u);
    setUsers(await db.staff.toArray());
    setForm({ role: 'viewer' });
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Settings & RBAC</h1>

      <div className="rounded border bg-white p-4 space-y-3">
        <div className="font-medium">Current Session Role</div>
        <select className="input" value={currentRole} onChange={e=>setCurrentRole(e.target.value as any)}>
          <option value="admin">Admin</option>
          <option value="manager">Manager</option>
          <option value="staff">Staff</option>
          <option value="viewer">Viewer</option>
        </select>
        <div className="text-sm text-slate-600">Permissions: read={can(currentRole,'read')?'?':'?'} write={can(currentRole,'write')?'?':'?'} manage={can(currentRole,'manage')?'?':'?'}</div>
      </div>

      <div className="rounded border bg-white p-4 space-y-3">
        <div className="font-medium">Add Staff User</div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          <input className="input" placeholder="Name" value={form.name||''} onChange={e=>setForm(f=>({...f, name:e.target.value}))} />
          <select className="input" value={form.role||'viewer'} onChange={e=>setForm(f=>({...f, role:e.target.value as any}))}>
            <option value="viewer">Viewer</option>
            <option value="staff">Staff</option>
            <option value="manager">Manager</option>
            <option value="admin">Admin</option>
          </select>
          <button className="btn" onClick={add}>Add</button>
        </div>
      </div>

      <div className="rounded border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left">
            <tr>
              <th className="p-2">Name</th>
              <th className="p-2">Role</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} className="border-t">
                <td className="p-2">{u.name}</td>
                <td className="p-2">{u.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <style jsx global>{`
        .input { @apply border rounded px-2 py-1 bg-white; }
        .btn { @apply border rounded px-3 py-2 bg-slate-900 text-white hover:bg-black; }
      `}</style>
    </div>
  );
}

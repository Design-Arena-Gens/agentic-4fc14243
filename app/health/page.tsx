"use client";
import { useEffect, useState } from 'react';
import { useDB, type HealthRecord, createId } from '@/lib/db';
import { BIHAR_DISEASES } from '@/lib/health';

export default function HealthPage() {
  const db = useDB();
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [form, setForm] = useState<Partial<HealthRecord>>({ type: 'vaccination' as const });

  useEffect(() => { db.health.toArray().then(setRecords); }, [db]);

  async function add() {
    if (!form.goatId) return;
    const rec: HealthRecord = {
      id: createId(),
      goatId: form.goatId!,
      date: form.date || new Date().toISOString().slice(0,10),
      type: (form.type as any) || 'checkup',
      details: form.details || '',
    };
    await db.health.add(rec);
    setRecords(await db.health.toArray());
    setForm({ type: 'vaccination' as const });
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Health Management</h1>
      <div className="rounded border bg-white p-4 space-y-3">
        <div className="font-medium">Add Health Record</div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
          <input className="input" placeholder="Goat ID" value={form.goatId||''} onChange={e=>setForm(f=>({...f, goatId:e.target.value}))} />
          <input className="input" type="date" value={form.date||''} onChange={e=>setForm(f=>({...f, date:e.target.value}))} />
          <select className="input" value={form.type} onChange={e=>setForm(f=>({...f, type:e.target.value as any}))}>
            <option value="vaccination">Vaccination</option>
            <option value="deworming">Deworming</option>
            <option value="treatment">Treatment</option>
            <option value="checkup">Checkup</option>
          </select>
          <select className="input" value={form.details||''} onChange={e=>setForm(f=>({...f, details:e.target.value}))}>
            <option value="">Select Disease/Detail</option>
            {BIHAR_DISEASES.map(d => (
              <option key={d.key} value={d.key}>{d.name}</option>
            ))}
          </select>
          <button className="btn" onClick={add}>Add</button>
        </div>
      </div>
      <div className="rounded border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left">
            <tr>
              <th className="p-2">Goat</th>
              <th className="p-2">Date</th>
              <th className="p-2">Type</th>
              <th className="p-2">Detail</th>
            </tr>
          </thead>
          <tbody>
            {records.map(r => (
              <tr key={r.id} className="border-t">
                <td className="p-2">{r.goatId}</td>
                <td className="p-2">{r.date}</td>
                <td className="p-2">{r.type}</td>
                <td className="p-2">{r.details}</td>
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

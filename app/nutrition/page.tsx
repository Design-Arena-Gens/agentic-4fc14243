"use client";
import { useEffect, useState } from 'react';
import { useDB, type FeedRecord, createId } from '@/lib/db';

const LOCAL_FEEDS = [
  { key: 'azolla', name: 'Azolla (Bihar local)' },
  { key: 'berseem', name: 'Berseem' },
  { key: 'mustard_cake', name: 'Mustard Cake' },
  { key: 'pea_husk', name: 'Pea Husk' },
];

export default function NutritionPage() {
  const db = useDB();
  const [records, setRecords] = useState<FeedRecord[]>([]);
  const [form, setForm] = useState<Partial<FeedRecord>>({});

  useEffect(() => { db.feeds.toArray().then(setRecords); }, [db]);

  async function add() {
    if (!form.feedType || !form.quantityKg) return;
    const rec: FeedRecord = {
      id: createId(),
      goatId: form.goatId,
      date: form.date || new Date().toISOString().slice(0,10),
      feedType: form.feedType!,
      quantityKg: Number(form.quantityKg),
      cost: Number(form.cost||0),
    };
    await db.feeds.add(rec);
    setRecords(await db.feeds.toArray());
    setForm({});
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Nutrition & Feed</h1>
      <div className="rounded border bg-white p-4 space-y-3">
        <div className="font-medium">Add Feed Record</div>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
          <input className="input" placeholder="Goat ID (blank = herd)" value={form.goatId||''} onChange={e=>setForm(f=>({...f, goatId:e.target.value||undefined}))} />
          <input className="input" type="date" value={form.date||''} onChange={e=>setForm(f=>({...f, date:e.target.value}))} />
          <select className="input" value={form.feedType||''} onChange={e=>setForm(f=>({...f, feedType:e.target.value}))}>
            <option value="">Select Feed</option>
            {LOCAL_FEEDS.map(f => <option key={f.key} value={f.key}>{f.name}</option>)}
          </select>
          <input className="input" type="number" step="0.01" placeholder="Quantity (kg)" value={form.quantityKg?.toString()||''} onChange={e=>setForm(f=>({...f, quantityKg:Number(e.target.value)}))} />
          <input className="input" type="number" step="0.01" placeholder="Cost (?)" value={form.cost?.toString()||''} onChange={e=>setForm(f=>({...f, cost:Number(e.target.value)}))} />
          <button className="btn" onClick={add}>Add</button>
        </div>
      </div>
      <div className="rounded border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left">
            <tr>
              <th className="p-2">Date</th>
              <th className="p-2">Goat</th>
              <th className="p-2">Feed</th>
              <th className="p-2">Qty (kg)</th>
              <th className="p-2">Cost (?)</th>
            </tr>
          </thead>
          <tbody>
            {records.map(r => (
              <tr key={r.id} className="border-t">
                <td className="p-2">{r.date}</td>
                <td className="p-2">{r.goatId||'Herd'}</td>
                <td className="p-2">{r.feedType}</td>
                <td className="p-2">{r.quantityKg}</td>
                <td className="p-2">{r.cost}</td>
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

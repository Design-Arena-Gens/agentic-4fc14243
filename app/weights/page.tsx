"use client";
import { useEffect, useState } from 'react';
import { useDB, type WeightRecord, createId } from '@/lib/db';
import { linearRegressionPredict } from '@/lib/prediction';

export default function WeightsPage() {
  const db = useDB();
  const [records, setRecords] = useState<WeightRecord[]>([]);
  const [form, setForm] = useState<Partial<WeightRecord>>({});
  const [prediction, setPrediction] = useState<number | null>(null);
  const [serverPrediction, setServerPrediction] = useState<number | null>(null);

  useEffect(() => { db.weights.toArray().then(setRecords); }, [db]);

  async function add() {
    if (!form.goatId || !form.weightKg) return;
    const rec: WeightRecord = {
      id: createId(),
      goatId: form.goatId!,
      date: form.date || new Date().toISOString().slice(0,10),
      weightKg: Number(form.weightKg),
    };
    await db.weights.add(rec);
    const list = await db.weights.where('goatId').equals(rec.goatId).toArray();
    setPrediction(linearRegressionPredict(list, 30));
    try {
      const res = await fetch('/api/predict', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ weights: list.map(x=>({ date:x.date, weightKg:x.weightKg })), futureDays: 30 }) });
      const json = await res.json();
      setServerPrediction(json.prediction ?? null);
    } catch {}
    setRecords(await db.weights.toArray());
    setForm({});
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Weights & Growth</h1>
      <div className="rounded border bg-white p-4 space-y-3">
        <div className="font-medium">Add Weight</div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
          <input className="input" placeholder="Goat ID" value={form.goatId||''} onChange={e=>setForm(f=>({...f, goatId:e.target.value}))} />
          <input className="input" type="date" value={form.date||''} onChange={e=>setForm(f=>({...f, date:e.target.value}))} />
          <input className="input" type="number" step="0.01" placeholder="Weight (kg)" value={form.weightKg?.toString()||''} onChange={e=>setForm(f=>({...f, weightKg:Number(e.target.value)}))} />
          <button className="btn" onClick={add}>Add</button>
          {prediction && <div className="text-sm text-slate-600 self-center">30d forecast (client): {prediction.toFixed(2)} kg</div>}
          {serverPrediction && <div className="text-sm text-slate-600 self-center">30d forecast (server): {serverPrediction.toFixed(2)} kg</div>}
        </div>
      </div>
      <div className="rounded border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left">
            <tr>
              <th className="p-2">Goat</th>
              <th className="p-2">Date</th>
              <th className="p-2">Weight (kg)</th>
            </tr>
          </thead>
          <tbody>
            {records.map(r => (
              <tr key={r.id} className="border-t">
                <td className="p-2">{r.goatId}</td>
                <td className="p-2">{r.date}</td>
                <td className="p-2">{r.weightKg}</td>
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

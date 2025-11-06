"use client";
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { useDB, type MovementRecord, createId } from '@/lib/db';

const Map = dynamic(() => import('@/components/SimpleMap'), { ssr: false });

export default function MovementPage() {
  const db = useDB();
  const [records, setRecords] = useState<MovementRecord[]>([]);
  const [form, setForm] = useState<Partial<MovementRecord>>({ lat: 26.59, lng: 85.49 });

  useEffect(() => { db.movements.toArray().then(setRecords); }, [db]);

  async function add() {
    if (!form.goatId || form.lat===undefined || form.lng===undefined) return;
    const rec: MovementRecord = {
      id: createId(),
      goatId: form.goatId!,
      date: form.date || new Date().toISOString().slice(0,10),
      lat: Number(form.lat),
      lng: Number(form.lng),
      note: form.note,
    };
    await db.movements.add(rec);
    setRecords(await db.movements.toArray());
    setForm(f => ({ ...f }));
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Movement & Location</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded border bg-white p-4 space-y-3">
          <div className="font-medium">Add Location</div>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
            <input className="input" placeholder="Goat ID" value={form.goatId||''} onChange={e=>setForm(f=>({...f, goatId:e.target.value}))} />
            <input className="input" type="date" value={form.date||''} onChange={e=>setForm(f=>({...f, date:e.target.value}))} />
            <input className="input" type="number" step="0.0001" placeholder="Lat" value={form.lat?.toString()||''} onChange={e=>setForm(f=>({...f, lat:Number(e.target.value)}))} />
            <input className="input" type="number" step="0.0001" placeholder="Lng" value={form.lng?.toString()||''} onChange={e=>setForm(f=>({...f, lng:Number(e.target.value)}))} />
            <input className="input" placeholder="Note" value={form.note||''} onChange={e=>setForm(f=>({...f, note:e.target.value}))} />
            <button className="btn" onClick={add}>Add</button>
          </div>
          <div className="text-xs text-slate-500">Default location Sitamarhi</div>
        </div>
        <div className="rounded border overflow-hidden">
          <Map points={records.map(r=>({ lat:r.lat, lng:r.lng, label:r.goatId }))} />
        </div>
      </div>
      <style jsx global>{`
        .input { @apply border rounded px-2 py-1 bg-white; }
        .btn { @apply border rounded px-3 py-2 bg-slate-900 text-white hover:bg-black; }
      `}</style>
    </div>
  );
}

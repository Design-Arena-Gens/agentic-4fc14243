"use client";
import { useEffect, useState } from 'react';
import { useDB, type Goat, createId } from '@/lib/db';
import { calculateCOI, isInbreedingRisk } from '@/lib/coi';

export default function GoatsPage() {
  const db = useDB();
  const [goats, setGoats] = useState<Goat[]>([]);
  const [form, setForm] = useState<Partial<Goat>>({ sex: 'F' as const });

  useEffect(() => { db.goats.toArray().then(setGoats); }, [db]);

  async function addGoat() {
    const id = createId();
    const goat: Goat = {
      id,
      tagId: form.tagId || id.slice(0, 8),
      name: form.name || 'Unnamed',
      sex: (form.sex as 'M'|'F') || 'F',
      birthDate: form.birthDate,
      breed: form.breed,
      sireId: form.sireId,
      damId: form.damId,
      createdAt: new Date().toISOString(),
    };
    await db.goats.add(goat);
    setGoats(await db.goats.toArray());
    setForm({ sex: 'F' });
  }

  const coiFor = (g: Goat) => calculateCOI(g.id, goats);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Registry</h1>

      <div className="rounded border bg-white p-4 space-y-3">
        <div className="font-medium">Add Goat</div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          <input className="input" placeholder="Name" value={form.name||''} onChange={e=>setForm(f=>({...f, name:e.target.value}))} />
          <input className="input" placeholder="Tag ID" value={form.tagId||''} onChange={e=>setForm(f=>({...f, tagId:e.target.value}))} />
          <select className="input" value={form.sex} onChange={e=>setForm(f=>({...f, sex:e.target.value as any}))}>
            <option value="F">Female</option>
            <option value="M">Male</option>
          </select>
          <input className="input" type="date" value={form.birthDate||''} onChange={e=>setForm(f=>({...f, birthDate:e.target.value}))} />
          <input className="input" placeholder="Breed" value={form.breed||''} onChange={e=>setForm(f=>({...f, breed:e.target.value}))} />
          <input className="input" placeholder="Sire ID" value={form.sireId||''} onChange={e=>setForm(f=>({...f, sireId:e.target.value}))} />
          <input className="input" placeholder="Dam ID" value={form.damId||''} onChange={e=>setForm(f=>({...f, damId:e.target.value}))} />
          <button className="btn" onClick={addGoat}>Add</button>
        </div>
      </div>

      <div className="rounded border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left">
            <tr>
              <th className="p-2">Name</th>
              <th className="p-2">Tag</th>
              <th className="p-2">Sex</th>
              <th className="p-2">Breed</th>
              <th className="p-2">COI</th>
            </tr>
          </thead>
          <tbody>
            {goats.map(g => {
              const coi = coiFor(g);
              return (
                <tr key={g.id} className="border-t">
                  <td className="p-2">{g.name}</td>
                  <td className="p-2">{g.tagId}</td>
                  <td className="p-2">{g.sex}</td>
                  <td className="p-2">{g.breed||'-'}</td>
                  <td className={`p-2 ${isInbreedingRisk(coi) ? 'text-red-600' : ''}`}>{(coi*100).toFixed(2)}%</td>
                </tr>
              );
            })}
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

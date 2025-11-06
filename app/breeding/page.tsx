"use client";
import { useEffect, useMemo, useState } from 'react';
import { useDB, type Goat } from '@/lib/db';
import { calculateCOI, isInbreedingRisk } from '@/lib/coi';

export default function BreedingPage() {
  const db = useDB();
  const [goats, setGoats] = useState<Goat[]>([]);
  const [sireId, setSireId] = useState('');
  const [damId, setDamId] = useState('');

  useEffect(() => { db.goats.toArray().then(setGoats); }, [db]);

  const coi = useMemo(() => {
    const hypothetical: Goat = { id: 'child', tagId: 'child', name: 'Child', sex: 'F', sireId, damId, createdAt: new Date().toISOString() } as any;
    return calculateCOI(hypothetical.id, [hypothetical, ...goats]);
  }, [goats, sireId, damId]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Breeding & Genetics</h1>
      <div className="rounded border bg-white p-4 space-y-3">
        <div className="font-medium">Inbreeding Risk Check</div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          <input className="input" placeholder="Sire ID" value={sireId} onChange={e=>setSireId(e.target.value)} />
          <input className="input" placeholder="Dam ID" value={damId} onChange={e=>setDamId(e.target.value)} />
          <div className={`p-2 rounded ${isInbreedingRisk(coi) ? 'text-red-600' : 'text-green-700'}`}>COI: {(coi*100).toFixed(2)}%</div>
        </div>
        <div className="text-sm text-slate-600">Search goat IDs on the Registry page.</div>
      </div>

      <div className="rounded border bg-white p-4">
        <div className="font-medium mb-2">Animals</div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm">
          {goats.map(g => (
            <div key={g.id} className="border rounded p-2">
              <div className="font-medium">{g.name} ({g.sex})</div>
              <div className="text-slate-600">ID: {g.id}</div>
              <div className="text-slate-600">Sire: {g.sireId||'-'} | Dam: {g.damId||'-'}</div>
            </div>
          ))}
        </div>
      </div>

      <style jsx global>{`
        .input { @apply border rounded px-2 py-1 bg-white; }
      `}</style>
    </div>
  );
}

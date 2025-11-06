"use client";
import { useEffect, useMemo, useState } from 'react';
import { useDB, type ProductionRecord, createId } from '@/lib/db';

export default function ProductionPage() {
  const db = useDB();
  const [records, setRecords] = useState<ProductionRecord[]>([]);
  const [form, setForm] = useState<Partial<ProductionRecord>>({ type: 'sale' });

  useEffect(() => { db.production.toArray().then(setRecords); }, [db]);

  async function add() {
    if (!form.type) return;
    const rec: ProductionRecord = {
      id: createId(),
      goatId: form.goatId,
      date: form.date || new Date().toISOString().slice(0,10),
      type: form.type as any,
      quantity: form.quantity ? Number(form.quantity) : undefined,
      revenue: form.revenue ? Number(form.revenue) : undefined,
      buyer: form.buyer,
    };
    await db.production.add(rec);
    setRecords(await db.production.toArray());
    setForm({ type: 'sale' });
  }

  const totals = useMemo(() => {
    const milk = records.filter(r=>r.type==='milk').reduce((s,r)=>s+(r.quantity||0),0);
    const meat = records.filter(r=>r.type==='meat').reduce((s,r)=>s+(r.quantity||0),0);
    const sales = records.filter(r=>r.type==='sale').reduce((s,r)=>s+(r.revenue||0),0);
    return { milk, meat, sales };
  }, [records]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Production & Sales</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded border bg-white p-4"><div className="text-sm text-slate-500">Milk (L)</div><div className="text-2xl font-bold">{totals.milk}</div></div>
        <div className="rounded border bg-white p-4"><div className="text-sm text-slate-500">Meat (kg)</div><div className="text-2xl font-bold">{totals.meat}</div></div>
        <div className="rounded border bg-white p-4"><div className="text-sm text-slate-500">Sales (?)</div><div className="text-2xl font-bold">{totals.sales}</div></div>
      </div>

      <div className="rounded border bg-white p-4 space-y-3">
        <div className="font-medium">Add Record</div>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
          <input className="input" placeholder="Goat ID (optional)" value={form.goatId||''} onChange={e=>setForm(f=>({...f, goatId:e.target.value||undefined}))} />
          <input className="input" type="date" value={form.date||''} onChange={e=>setForm(f=>({...f, date:e.target.value}))} />
          <select className="input" value={form.type||'sale'} onChange={e=>setForm(f=>({...f, type:e.target.value as any}))}>
            <option value="milk">Milk</option>
            <option value="meat">Meat</option>
            <option value="sale">Sale</option>
          </select>
          <input className="input" type="number" step="0.01" placeholder="Quantity" value={form.quantity?.toString()||''} onChange={e=>setForm(f=>({...f, quantity:Number(e.target.value)}))} />
          <input className="input" type="number" step="0.01" placeholder="Revenue" value={form.revenue?.toString()||''} onChange={e=>setForm(f=>({...f, revenue:Number(e.target.value)}))} />
          <input className="input" placeholder="Buyer" value={form.buyer||''} onChange={e=>setForm(f=>({...f, buyer:e.target.value}))} />
          <button className="btn" onClick={add}>Add</button>
        </div>
      </div>

      <div className="rounded border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left">
            <tr>
              <th className="p-2">Date</th>
              <th className="p-2">Type</th>
              <th className="p-2">Goat</th>
              <th className="p-2">Qty</th>
              <th className="p-2">Revenue</th>
              <th className="p-2">Buyer</th>
            </tr>
          </thead>
          <tbody>
            {records.map(r => (
              <tr key={r.id} className="border-t">
                <td className="p-2">{r.date}</td>
                <td className="p-2">{r.type}</td>
                <td className="p-2">{r.goatId||'-'}</td>
                <td className="p-2">{r.quantity||'-'}</td>
                <td className="p-2">{r.revenue||'-'}</td>
                <td className="p-2">{r.buyer||'-'}</td>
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

"use client";
import { useEffect, useMemo, useState } from 'react';
import { useDB, type FinanceRecord, createId } from '@/lib/db';

export default function FinancePage() {
  const db = useDB();
  const [records, setRecords] = useState<FinanceRecord[]>([]);
  const [form, setForm] = useState<Partial<FinanceRecord>>({ type: 'expense' });

  useEffect(() => { db.finance.toArray().then(setRecords); }, [db]);

  async function add() {
    if (!form.amount || !form.category) return;
    const rec: FinanceRecord = {
      id: createId(),
      date: form.date || new Date().toISOString().slice(0,10),
      type: (form.type as any) || 'expense',
      category: form.category!,
      amount: Number(form.amount),
      note: form.note,
    };
    await db.finance.add(rec);
    setRecords(await db.finance.toArray());
    setForm({ type: 'expense' });
  }

  const totals = useMemo(() => {
    const income = records.filter(r => r.type==='income').reduce((s,r)=>s+r.amount,0);
    const expense = records.filter(r => r.type==='expense').reduce((s,r)=>s+r.amount,0);
    const pnl = income - expense;
    return { income, expense, pnl };
  }, [records]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Financial Management</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded border bg-white p-4">
          <div className="text-sm text-slate-500">Income (?)</div>
          <div className="text-2xl font-bold">{totals.income.toFixed(2)}</div>
        </div>
        <div className="rounded border bg-white p-4">
          <div className="text-sm text-slate-500">Expenses (?)</div>
          <div className="text-2xl font-bold">{totals.expense.toFixed(2)}</div>
        </div>
        <div className={`rounded border bg-white p-4 ${totals.pnl<0?'text-red-600':''}`}>
          <div className="text-sm text-slate-500">P&L (?)</div>
          <div className="text-2xl font-bold">{totals.pnl.toFixed(2)}</div>
        </div>
      </div>

      <div className="rounded border bg-white p-4 space-y-3">
        <div className="font-medium">Add Record</div>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
          <input className="input" type="date" value={form.date||''} onChange={e=>setForm(f=>({...f, date:e.target.value}))} />
          <select className="input" value={form.type} onChange={e=>setForm(f=>({...f, type:e.target.value as any}))}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <input className="input" placeholder="Category" value={form.category||''} onChange={e=>setForm(f=>({...f, category:e.target.value}))} />
          <input className="input" type="number" step="0.01" placeholder="Amount" value={form.amount?.toString()||''} onChange={e=>setForm(f=>({...f, amount:Number(e.target.value)}))} />
          <input className="input" placeholder="Note" value={form.note||''} onChange={e=>setForm(f=>({...f, note:e.target.value}))} />
          <button className="btn" onClick={add}>Add</button>
        </div>
      </div>

      <div className="rounded border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left">
            <tr>
              <th className="p-2">Date</th>
              <th className="p-2">Type</th>
              <th className="p-2">Category</th>
              <th className="p-2">Amount</th>
              <th className="p-2">Note</th>
            </tr>
          </thead>
          <tbody>
            {records.map(r => (
              <tr key={r.id} className="border-t">
                <td className="p-2">{r.date}</td>
                <td className="p-2">{r.type}</td>
                <td className="p-2">{r.category}</td>
                <td className="p-2">{r.amount}</td>
                <td className="p-2">{r.note||''}</td>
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

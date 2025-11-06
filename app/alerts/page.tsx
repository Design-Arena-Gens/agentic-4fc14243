"use client";
import { useEffect, useState } from 'react';
import { useDB, type AlertItem, createId } from '@/lib/db';

export default function AlertsPage() {
  const db = useDB();
  const [alerts, setAlerts] = useState<AlertItem[]>([]);

  useEffect(() => { db.alerts.toArray().then(setAlerts); }, [db]);

  async function add(message: string, severity: 'low'|'medium'|'high') {
    const a: AlertItem = { id: createId(), createdAt: new Date().toISOString(), message, severity, resolved: false };
    await db.alerts.add(a);
    setAlerts(await db.alerts.toArray());
  }

  async function toggle(id: string) {
    const a = await db.alerts.get(id);
    if (!a) return;
    a.resolved = !a.resolved;
    await db.alerts.put(a);
    setAlerts(await db.alerts.toArray());
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Alerts & Notifications</h1>

      <div className="rounded border bg-white p-4 space-x-2">
        <button className="btn" onClick={()=>add('Vaccination overdue', 'high')}>Vaccination Overdue</button>
        <button className="btn" onClick={()=>add('Weight loss detected', 'medium')}>Weight Loss</button>
        <button className="btn" onClick={()=>add('Feed stock low', 'low')}>Feed Stock Low</button>
      </div>

      <div className="rounded border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left">
            <tr>
              <th className="p-2">Time</th>
              <th className="p-2">Severity</th>
              <th className="p-2">Message</th>
              <th className="p-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {alerts.map(a => (
              <tr key={a.id} className="border-t">
                <td className="p-2">{new Date(a.createdAt).toLocaleString()}</td>
                <td className={`p-2 ${a.severity==='high'?'text-red-600':a.severity==='medium'?'text-orange-600':'text-slate-600'}`}>{a.severity}</td>
                <td className="p-2">{a.message}</td>
                <td className="p-2"><button className="btn" onClick={()=>toggle(a.id)}>{a.resolved?'Reopen':'Resolve'}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <style jsx global>{`
        .btn { @apply border rounded px-3 py-2 bg-slate-900 text-white hover:bg-black text-sm; }
      `}</style>
    </div>
  );
}

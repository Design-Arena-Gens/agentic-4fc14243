"use client";
import { useEffect, useState } from 'react';
import { useDB, type TaskItem, createId } from '@/lib/db';

export default function StaffPage() {
  const db = useDB();
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [form, setForm] = useState<Partial<TaskItem>>({});

  useEffect(() => { db.tasks.toArray().then(setTasks); }, [db]);

  async function add() {
    if (!form.title) return;
    const t: TaskItem = { id: createId(), title: form.title!, dueDate: form.dueDate, assignedToId: form.assignedToId, done: false, createdAt: new Date().toISOString() };
    await db.tasks.add(t);
    setTasks(await db.tasks.toArray());
    setForm({});
  }

  async function toggle(id: string) {
    const t = await db.tasks.get(id);
    if (!t) return;
    t.done = !t.done;
    await db.tasks.put(t);
    setTasks(await db.tasks.toArray());
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Staff & Task Management</h1>
      <div className="rounded border bg-white p-4 space-y-3">
        <div className="font-medium">Add Task</div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
          <input className="input" placeholder="Title" value={form.title||''} onChange={e=>setForm(f=>({...f, title:e.target.value}))} />
          <input className="input" type="date" value={form.dueDate||''} onChange={e=>setForm(f=>({...f, dueDate:e.target.value}))} />
          <input className="input" placeholder="Assign to (User ID)" value={form.assignedToId||''} onChange={e=>setForm(f=>({...f, assignedToId:e.target.value}))} />
          <button className="btn" onClick={add}>Add</button>
        </div>
      </div>

      <div className="rounded border bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left">
            <tr>
              <th className="p-2">Title</th>
              <th className="p-2">Due</th>
              <th className="p-2">Assignee</th>
              <th className="p-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map(t => (
              <tr key={t.id} className="border-t">
                <td className="p-2">{t.title}</td>
                <td className="p-2">{t.dueDate||'-'}</td>
                <td className="p-2">{t.assignedToId||'-'}</td>
                <td className="p-2"><button className="btn" onClick={()=>toggle(t.id)}>{t.done?'Done':'Open'}</button></td>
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

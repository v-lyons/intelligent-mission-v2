'use client';

import React, { useState } from 'react';
import { Plus, Trash2, Cloud, History } from 'lucide-react';

export default function Watchlist({ people, logs, onSave }: { people: any[]; logs: any[]; onSave: (p: any[], l?: any[]) => void }) {
  const [name, setName] = useState('');

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave([...people, { id: `P-${Math.floor(100 + Math.random() * 900)}`, name, group: 'Watchlist Alpha', status: 'Active Target' }]);
    setName('');
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-bold uppercase text-cyan-400 flex items-center gap-1.5"><Cloud className="w-4 h-4" /> Cloud Watchlist ({people.length})</span>
          <form onSubmit={add} className="flex gap-2">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Target Name..." className="rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-sm" />
            <button type="submit" className="bg-cyan-600 px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1"><Plus className="w-4 h-4" /> Add</button>
          </form>
        </div>
        <div className="divide-y divide-slate-800">
          {people.map((p) => (
            <div key={p.id} className="py-2.5 flex items-center justify-between text-sm">
              <div><b>{p.name}</b> <span className="text-xs font-mono text-cyan-400 ml-1">{p.id}</span></div>
              <button onClick={() => onSave(people.filter((x) => x.id !== p.id))} className="text-slate-500 hover:text-rose-400 p-1.5"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
        <div className="text-sm font-bold uppercase text-cyan-400 flex items-center gap-1.5"><History className="w-4 h-4" /> Mission Log ({logs.length})</div>
        {!logs.length ? <p className="text-xs text-slate-500">No scans recorded yet.</p> : logs.map((l, i) => (
          <div key={i} className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-1">
            <div className="flex justify-between text-slate-400"><span>{l.mode.toUpperCase()} • {l.time}</span><span>{l.gps}</span></div>
            <div className="font-semibold text-white">{l.summary}</div>
            <div className="text-slate-300">{l.details}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

export default function Watchlist() {
  const [people, setPeople] = useState([
    { id: 'P-104', name: 'Viktor Krum', group: 'Watchlist Alpha', status: 'Voice + 4 Faces' },
    { id: 'P-109', name: 'Elena Rostova', group: 'Watchlist Alpha', status: '3 Faces Enrolled' },
  ]);
  const [name, setName] = useState('');

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setPeople([...people, { id: `P-${Math.floor(100 + Math.random() * 900)}`, name, group: 'Watchlist Alpha', status: '1 Face Enrolled' }]);
    setName('');
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-base font-semibold uppercase text-cyan-400">Known Individuals</h2>
        <form onSubmit={add} className="flex gap-2">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name..." className="rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-sm" />
          <button type="submit" className="bg-cyan-600 px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1"><Plus className="w-4 h-4" /> Add</button>
        </form>
      </div>
      <div className="divide-y divide-slate-800">
        {people.map((p) => (
          <div key={p.id} className="py-3 flex items-center justify-between">
            <div>
              <div className="font-semibold">{p.name} <span className="text-xs font-mono text-cyan-400 ml-2">{p.id}</span></div>
              <div className="text-xs text-slate-400">{p.group} • {p.status}</div>
            </div>
            <button onClick={() => setPeople(people.filter((x) => x.id !== p.id))} className="text-slate-500 hover:text-rose-400 p-2"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

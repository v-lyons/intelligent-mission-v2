'use client';

import React, { useState } from 'react';
import { Mic, Image as Img, Video, FileText, Users, Upload, ShieldAlert, CheckCircle2, Loader2 } from 'lucide-react';
import Watchlist from './Watchlist';

type Tab = 'audio' | 'image' | 'video' | 'text' | 'individuals';

export default function Home() {
  const [tab, setTab] = useState<Tab>('audio');
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('');
  const [res, setRes] = useState<any>(null);

  const analyze = async () => {
    setLoading(true);
    setRes(null);
    const fd = new FormData();
    fd.append('mode', tab);
    if (file) fd.append('file', file);
    if (text) fd.append('text', text);
    const r = await fetch('/api/analyze', { method: 'POST', body: fd });
    setRes(await r.json());
    setLoading(false);
  };

  const tabs = [
    { id: 'audio', label: 'Audio', icon: Mic },
    { id: 'image', label: 'Image', icon: Img },
    { id: 'video', label: 'Video', icon: Video },
    { id: 'text', label: 'Text', icon: FileText },
    { id: 'individuals', label: 'Watchlist', icon: Users },
  ] as const;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900 px-6 py-4 flex items-center gap-3">
        <ShieldAlert className="w-7 h-7 text-cyan-400" />
        <h1 className="text-lg font-bold tracking-wide">INTELLIGENT MISSION</h1>
      </header>

      <nav className="flex flex-wrap gap-2 px-6 py-3 bg-slate-900/50 border-b border-slate-800">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => { setTab(id); setFile(null); setRes(null); }}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium ${tab === id ? 'bg-cyan-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}>
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </nav>

      <main className="max-w-4xl mx-auto p-6">
        {tab === 'individuals' ? <Watchlist /> : (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
              <h2 className="text-sm font-semibold uppercase text-cyan-400">{tab} Input</h2>
              {tab === 'text' ? (
                <textarea rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste text to analyze..." className="w-full rounded-lg bg-slate-950 border border-slate-700 p-3 text-sm" />
              ) : (
                <label className="border-2 border-dashed border-slate-700 rounded-xl p-8 flex flex-col items-center cursor-pointer bg-slate-950/50">
                  <Upload className="w-7 h-7 text-slate-400 mb-2" />
                  <span className="text-sm">{file ? file.name : `Upload ${tab} (or run sample)`}</span>
                  <input type="file" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                </label>
              )}
              <button onClick={analyze} disabled={loading} className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 rounded-lg font-medium text-sm flex items-center justify-center gap-2">
                {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing...</> : `Analyze ${tab}`}
              </button>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
              <h2 className="text-sm font-semibold uppercase text-cyan-400">Findings</h2>
              {!res ? <p className="text-sm text-slate-500 py-10 text-center">Click Analyze to view results.</p> : (
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-2 text-emerald-400 font-medium"><CheckCircle2 className="w-5 h-5" /> Complete</div>
                  {res.speaker && <div className="p-3 rounded-lg bg-slate-950 border border-cyan-900"><b>{res.speaker.name}</b> ({Math.round(res.confidence * 100)}%)<p className="text-xs text-slate-400 mt-1">{res.transcript}</p></div>}
                  {res.matches && <div className="p-3 rounded-lg bg-slate-950 border border-slate-800"><b>Match:</b> {res.matches[0]?.name}<p className="text-xs text-slate-400 mt-1">Objects: {res.objects.join(', ')}</p></div>}
                  {res.appearances && <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">{res.appearances.map((a: any, i: number) => <div key={i}>{a.timestamp} -- <b>{a.person}</b></div>)}</div>}
                  {res.sentiment && <div className="p-3 rounded-lg bg-slate-950 border border-slate-800"><b>Sentiment:</b> {res.sentiment}<p className="text-xs text-slate-400 mt-1">Entities: {res.keyPhrases.join(', ')}</p></div>}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

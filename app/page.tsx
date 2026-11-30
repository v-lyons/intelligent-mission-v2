'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Mic, Image as Img, Video, FileText, Users, Camera, ShieldAlert, Loader2, LogOut, MapPin, Share2, AlertTriangle } from 'lucide-react';
import Watchlist from './Watchlist';

type Tab = 'audio' | 'image' | 'video' | 'text' | 'individuals';

export default function Home() {
  const [tab, setTab] = useState<Tab>('audio');
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('');
  const [res, setRes] = useState<any>(null);
  const [gps, setGps] = useState('GPS Pending');
  const [people, setPeople] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [copied, setCopied] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetch('/api/store').then((r) => r.json()).then((d) => { setPeople(d.watchlist || []); setLogs(d.logs || []); });
    navigator.geolocation?.getCurrentPosition(
      (p) => setGps(`${p.coords.latitude.toFixed(4)}, ${p.coords.longitude.toFixed(4)}`),
      () => setGps('GPS Off')
    );
  }, []);

  const saveCloud = async (w: any[], l = logs) => {
    setPeople(w); setLogs(l);
    await fetch('/api/store', { method: 'POST', body: JSON.stringify({ watchlist: w, logs: l }) });
  };

  const analyze = async () => {
    setLoading(true); setRes(null);
    const fd = new FormData();
    fd.append('mode', tab);
    fd.append('watchlist', people.map((p) => p.name).join(', '));
    if (file) fd.append('file', file);
    if (text) fd.append('text', text);

    const r = await fetch('/api/analyze', { method: 'POST', body: fd });
    const data = await r.json();
    setRes(data);
    const entry = { mode: tab, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), gps, ...data };
    saveCloud(people, [entry, ...logs]);
    setLoading(false);
  };

  const exportDossier = () => {
    const report = `INTELLIGENT MISSION DOSSIER\nTime: ${new Date().toLocaleString()}\nLocation: ${gps}\nMode: ${tab.toUpperCase()}\nAlert: ${res.watchlistAlert || 'None'}\nSummary: ${res.summary}\nDetails: ${res.details}`;
    navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const logout = async () => { await fetch('/api/login', { method: 'DELETE' }); router.push('/login'); router.refresh(); };

  const tabs = [
    { id: 'audio', label: 'Audio', icon: Mic },
    { id: 'image', label: 'Image', icon: Img },
    { id: 'video', label: 'Video', icon: Video },
    { id: 'text', label: 'Text', icon: FileText },
    { id: 'individuals', label: 'Watchlist & Log', icon: Users },
  ] as const;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900 px-5 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="w-6 h-6 text-cyan-400" />
          <div>
            <h1 className="text-base font-bold tracking-wide">INTELLIGENT MISSION</h1>
            <div className="text-[11px] text-slate-400 flex items-center gap-1"><MapPin className="w-3 h-3 text-cyan-400" /> {gps}</div>
          </div>
        </div>
        <button onClick={logout} className="flex items-center gap-1 text-xs text-slate-400 hover:text-rose-400 border border-slate-700 px-2.5 py-1.5 rounded-lg">
          <LogOut className="w-3.5 h-3.5" /> Out
        </button>
      </header>

      <nav className="flex flex-wrap gap-1.5 px-5 py-2.5 bg-slate-900/50 border-b border-slate-800">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => { setTab(id); setFile(null); setRes(null); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium ${tab === id ? 'bg-cyan-600 text-white' : 'text-slate-300 hover:bg-slate-800'}`}>
            <Icon className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </nav>

      <main className="max-w-4xl mx-auto p-5">
        {tab === 'individuals' ? <Watchlist people={people} logs={logs} onSave={saveCloud} /> : (
          <div className="grid md:grid-cols-2 gap-5">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-xs font-bold uppercase text-cyan-400">{tab} Capture & Input</h2>
              {tab === 'text' ? (
                <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste intercepted text..." className="w-full rounded-lg bg-slate-950 border border-slate-700 p-3 text-sm" />
              ) : (
                <label className="border-2 border-dashed border-slate-700 rounded-xl p-6 flex flex-col items-center cursor-pointer bg-slate-950/50 text-center">
                  <Camera className="w-7 h-7 text-cyan-400 mb-2" />
                  <span className="text-sm font-medium">{file ? file.name : `Capture or Upload ${tab}`}</span>
                  <span className="text-xs text-slate-500 mt-1">Opens iPhone Camera, Mic, or Library</span>
                  <input
                    type="file"
                    accept={tab === 'image' ? 'image/*' : tab === 'video' ? 'video/*' : 'audio/*'}
                    capture={tab === 'image' || tab === 'video' ? 'environment' : undefined}
                    className="hidden"
                    onChange={(e) => setFile(e.target.files?.item(0) || null)}
                  />
                </label>
              )}
              <button onClick={analyze} disabled={loading} className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 rounded-lg font-medium text-sm flex items-center justify-center gap-2">
                {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</> : `Analyze ${tab}`}
              </button>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase text-cyan-400">Intelligence Findings</h2>
                {res && (
                  <button onClick={exportDossier} className="text-xs bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded flex items-center gap-1 text-cyan-300">
                    <Share2 className="w-3 h-3" /> {copied ? 'Copied!' : 'Copy Dossier'}
                  </button>
                )}
              </div>
              {!res ? <p className="text-xs text-slate-500 py-10 text-center">Capture or upload media to generate findings.</p> : (
                <div className="space-y-3 text-sm">
                  {res.watchlistAlert && res.watchlistAlert !== 'null' && (
                    <div className="p-3 rounded-lg bg-rose-950/80 border border-rose-500 text-rose-200 font-bold flex items-center gap-2 text-xs">
                      <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" /> {res.watchlistAlert}
                    </div>
                  )}
                  <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
                    <div className="font-bold text-white">{res.summary}</div>
                    <p className="text-xs text-slate-300 leading-relaxed">{res.details}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

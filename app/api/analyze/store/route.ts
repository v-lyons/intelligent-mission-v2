import { NextRequest, NextResponse } from 'next/server';

const DEFAULT_WATCHLIST = [
  { id: 'P-104', name: 'Viktor Krum', group: 'Watchlist Alpha', status: 'Voice + 4 Faces' },
  { id: 'P-109', name: 'Elena Rostova', group: 'Watchlist Alpha', status: '3 Faces Enrolled' },
];

async function redis(cmd: string[]) {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  const r = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  return r.json();
}

export async function GET() {
  const [w, l] = await Promise.all([redis(['GET', 'im_watchlist']), redis(['GET', 'im_logs'])]);
  return NextResponse.json({
    watchlist: w?.result ? JSON.parse(w.result) : DEFAULT_WATCHLIST,
    logs: l?.result ? JSON.parse(l.result) : [],
  });
}

export async function POST(req: NextRequest) {
  const { watchlist, logs } = await req.json();
  if (watchlist) await redis(['SET', 'im_watchlist', JSON.stringify(watchlist)]);
  if (logs) await redis(['SET', 'im_logs', JSON.stringify(logs.slice(0, 30))]);
  return NextResponse.json({ ok: true });
}

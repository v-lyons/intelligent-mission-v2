import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const fd = await req.formData();
  const mode = fd.get('mode') as string;
  const text = (fd.get('text') as string) || 'Sample intercept.';
  const file = fd.get('file') as File | null;

  await new Promise((r) => setTimeout(r, 700));

  if (mode === 'audio') {
    return NextResponse.json({
      fileName: file?.name || 'intercept_042.wav',
      confidence: 0.94,
      speaker: { id: 'P-104', name: 'Viktor Krum', group: 'Watchlist Alpha', notes: 'Voiceprint #8821-A' },
      transcript: 'Confirming package arrival at Sector 4 dock at 0200 hours.',
    });
  }

  if (mode === 'image') {
    return NextResponse.json({
      fileName: file?.name || 'cam_09.jpg',
      matches: [{ name: 'Elena Rostova', confidence: 0.91 }],
      objects: ['Vehicle (Sedan)', 'Briefcase', 'Gate Sign'],
    });
  }

  if (mode === 'video') {
    return NextResponse.json({
      fileName: file?.name || 'drone_12.mp4',
      appearances: [
        { timestamp: '00:08', person: 'Viktor Krum' },
        { timestamp: '00:29', person: 'Elena Rostova' },
      ],
    });
  }

  return NextResponse.json({
    sentiment: 'Negative / Alert (0.82)',
    keyPhrases: ['Sector 4 dock', '0200 hours', 'unscheduled transfer'],
    originalText: text,
  });
}

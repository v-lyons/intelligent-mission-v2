import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const fd = await req.formData();
  const mode = fd.get('mode') as string;
  const text = (fd.get('text') as string) || '';
  const watchlist = (fd.get('watchlist') as string) || 'Viktor Krum, Elena Rostova';
  const file = fd.get('file') as File | null;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return NextResponse.json({
      summary: 'Demo Mode (Add GEMINI_API_KEY in Vercel)',
      details: `Scanned ${mode} against Watchlist: ${watchlist}`,
      watchlistAlert: text.toLowerCase().includes('viktor') ? 'MATCH: Viktor Krum' : null,
    });
  }

  try {
    const prompt = `You are an intelligence analyst. Watchlist targets: [${watchlist}].
Analyze this ${mode} input. Flag if any watchlist target is seen, heard, or mentioned.
Return strictly JSON: {"summary":"short headline","details":"key findings/transcript/objects","watchlistAlert":"MATCH: Name or null"}
${mode === 'text' ? `Text: ${text}` : ''}`;

    const parts: any[] = [{ text: prompt }];
    if (file && mode !== 'text') {
      const buf = Buffer.from(await file.arrayBuffer());
      parts.push({ inlineData: { mimeType: file.type || 'application/octet-stream', data: buf.toString('base64') } });
    }

    const r = await fetch(
      `https://googleapis.com{apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseMimeType: 'application/json' } }),
      }
    );
    const data = await r.json();
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
data.candidates?.?.content?.parts?.?.text || '{}';
    return NextResponse.json(JSON.parse(raw));
  } catch (e: any) {
    return NextResponse.json({ summary: 'Analysis Error', details: e.message }, { status: 500 });
  }
}

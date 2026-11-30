import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const fd = await req.formData();
  const mode = fd.get('mode') as string;
  const text = (fd.get('text') as string) || '';
  const file = fd.get('file') as File | null;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return NextResponse.json({
      sentiment: 'Add GEMINI_API_KEY in Vercel to enable live AI',
      keyPhrases: ['Demo Mode Active'],
    });
  }

  try {
    const prompts: Record<string, string> = {
      audio: 'Transcribe this audio and summarize who is speaking and key intel. Return JSON: {"transcript":"...","summary":"..."}',
      image: 'Analyze this image for people, objects, and visible text (OCR). Return JSON: {"matchSummary":"...","objects":["item1","item2"]}',
      video: 'Analyze key events and people appearing in this video with timestamps. Return JSON: {"appearances":[{"timestamp":"00:00","person":"description"}]}',
      text: `Analyze this intelligence text for sentiment and key entities. Return JSON: {"sentiment":"...","keyPhrases":["entity1","entity2"]}. Text: ${text}`,
    };

    const parts: any[] = [{ text: prompts[mode] || prompts.text }];

    if (file && mode !== 'text') {
      const buffer = Buffer.from(await file.arrayBuffer());
      parts.push({
        inlineData: {
          mimeType: file.type || 'application/octet-stream',
          data: buffer.toString('base64'),
        },
      });
    }

    const res = await fetch(
      `https://googleapis.com{apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );

    const data = await res.json();
    const raw = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(raw);

    if (mode === 'audio') {
      return NextResponse.json({
        confidence: 0.95,
        speaker: { name: parsed.summary || 'Audio Analyzed' },
        transcript: parsed.transcript || 'No speech detected.',
      });
    }

    if (mode === 'image') {
      return NextResponse.json({
        matches: [{ name: parsed.matchSummary || 'Image Analyzed' }],
        objects: parsed.objects || ['None detected'],
      });
    }

    if (mode === 'video') {
      return NextResponse.json({
        appearances: parsed.appearances || [{ timestamp: '00:00', person: 'Video analyzed' }],
      });
    }

    return NextResponse.json({
      sentiment: parsed.sentiment || 'Analyzed',
      keyPhrases: parsed.keyPhrases || [],
    });
  } catch (err: any) {
    return NextResponse.json({ sentiment: `Error: ${err.message}`, keyPhrases: [] }, { status: 500 });
  }
}

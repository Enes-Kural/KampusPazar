import { NextRequest, NextResponse } from 'next/server';
import { get, verify } from '@/lib/storage';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  const s = req.nextUrl.searchParams;
  const p = s.get('p') ?? '', e = +(s.get('e') ?? 0), sig = s.get('s') ?? '';
  if (p.includes('..') || !verify(p, e, sig))
    return NextResponse.json({ error: 'Bağlantı geçersiz veya süresi doldu.' }, { status: 403 });

  const buf = await get(p).catch(() => null);
  if (!buf) return NextResponse.json({ error: 'Dosya yok.' }, { status: 404 });

  return new NextResponse(new Uint8Array(buf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': s.get('d') ? `attachment; filename="not.pdf"` : 'inline',
      'Cache-Control': 'private, no-store',
    },
  });
}

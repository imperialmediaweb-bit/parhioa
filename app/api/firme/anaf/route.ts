import { NextRequest, NextResponse } from 'next/server';
import { lookupAnaf } from '@/lib/anaf';
import { rateLimit, clientIp } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** GET /api/firme/anaf?cui=123 — datele firmei de la ANAF, pentru formularul /firme. */
export async function GET(req: NextRequest) {
  if (!rateLimit(`anaf:${clientIp(req)}`, 20, 60_000).ok) {
    return NextResponse.json({ found: false, error: 'Prea multe căutări. Încercați peste un minut.' }, { status: 429 });
  }
  const cui = req.nextUrl.searchParams.get('cui') || '';
  try {
    const firma = await lookupAnaf(cui);
    if (!firma) return NextResponse.json({ found: false });
    return NextResponse.json({ found: true, firma });
  } catch {
    return NextResponse.json(
      { found: false, error: 'ANAF nu răspunde acum. Completați datele de mână sau reîncercați.' },
      { status: 503 },
    );
  }
}

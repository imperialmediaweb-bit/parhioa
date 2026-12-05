import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdminAuthorized } from '@/lib/admin-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** POST { date: AAAA-LL-ZZ, time: HH:MM, name, place? } — părintele adaugă o slujbă specială. */
export async function POST(req: NextRequest) {
  if (!isAdminAuthorized(req.nextUrl.searchParams.get('key'))) return NextResponse.json({ error: 'Neautorizat' }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const date = String(b.date || '');
  const time = String(b.time || '');
  const name = String(b.name || '').trim().slice(0, 120);
  const place = String(b.place || '').trim().slice(0, 160) || null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time) || name.length < 3) {
    return NextResponse.json({ error: 'Completați data, ora și numele slujbei.' }, { status: 400 });
  }
  const s = await prisma.specialService.create({ data: { date, time, name, place } });
  return NextResponse.json({ ok: true, id: s.id });
}

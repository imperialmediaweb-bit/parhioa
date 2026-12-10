import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdminAuthorized } from '@/lib/admin-auth';
import { sendPushToAll, isPushConfigured } from '@/lib/push';
import { LOC_SLUJBE, dataPeste } from '@/lib/program-slujbe';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST { date: AAAA-LL-ZZ, time: HH:MM, name, place?, notify? } — părintele adaugă o slujbă specială.
 * Cu notify (implicit da), anunțul pleacă imediat pe telefoane; reamintirea din seara dinainte rămâne.
 */
export async function POST(req: NextRequest) {
  if (!(await isAdminAuthorized(req.nextUrl.searchParams.get('key'))))
    return NextResponse.json({ error: 'Neautorizat' }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const date = String(b.date || '');
  const time = String(b.time || '');
  const name = String(b.name || '')
    .trim()
    .slice(0, 120);
  const place =
    String(b.place || '')
      .trim()
      .slice(0, 160) || null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time) || name.length < 3) {
    return NextResponse.json({ error: 'Completați data, ora și numele slujbei.' }, { status: 400 });
  }
  const s = await prisma.specialService.create({ data: { date, time, name, place } });

  let notificari: { sent: number; total: number } | null = null;
  if (b.notify !== false && date >= dataPeste(0) && isPushConfigured()) {
    const zi = new Date(`${date}T12:00:00Z`).toLocaleDateString('ro-RO', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC',
    });
    const r = await sendPushToAll({
      title: `Slujbă nouă: ${name}`,
      body: `${zi.charAt(0).toUpperCase()}${zi.slice(1)}, ora ${time} · ${place || LOC_SLUJBE.nume}. Vă așteptăm cu drag! ☩`,
      url: '/#program',
    }).catch(() => null);
    if (r) notificari = { sent: r.sent, total: r.total };
  }
  return NextResponse.json({ ok: true, id: s.id, notificari });
}

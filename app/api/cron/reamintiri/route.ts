import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import { prisma } from '@/lib/prisma';
import { isAdminKeyValid } from '@/lib/admin-auth';
import { sendPushToAll, isPushConfigured } from '@/lib/push';
import { reamintirePentruMaine, reamintirePentruAzi, dataPeste } from '@/lib/program-slujbe';
import { ajunulAzi, ajunulMaine, anuntAjunul } from '@/lib/ajunul';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function eq(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function isAuthorized(req: NextRequest): boolean {
  const expected = process.env.CRON_SECRET;
  if (expected) {
    const auth = req.headers.get('authorization');
    if (auth && eq(auth, `Bearer ${expected}`)) return true;
    const q = req.nextUrl.searchParams.get('secret');
    return !!q && eq(q, expected);
  }
  return isAdminKeyValid(req.nextUrl.searchParams.get('key'));
}

/**
 * Rulează în fiecare seară (~18:00 ora României): dacă mâine e Liturghia,
 * Maslul sau o slujbă specială (priveghere, sărbătoare), trimite o singură
 * notificare „Mâine… vă așteptăm”. Nu trimite de două ori pentru aceeași zi.
 * ?azi=1 → notificarea de dimineață pentru tot ce e azi după ora 12 (spovedanie, slujbe speciale).
 * Când părintele umblă cu Ajunul pleacă în plus, separat, străzile și orele (mâine / azi).
 * ?test=1 → arată doar ce s-ar trimite, fără să trimită.
 */
export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) return NextResponse.json({ error: 'Neautorizat' }, { status: 401 });
  const specials = await prisma.specialService
    .findMany({ where: { date: { gte: dataPeste(0), lte: dataPeste(2) } } })
    .catch(() => []);
  const azi = req.nextUrl.searchParams.get('azi') === '1';
  const slujbe = azi ? reamintirePentruAzi(specials) : reamintirePentruMaine(specials);
  const ajunul = azi ? ajunulAzi() : ajunulMaine();
  const reamintiri = [slujbe && { ...slujbe, url: '/#program' }, ajunul, anuntAjunul()].filter((r) => r !== null);

  if (!reamintiri.length) {
    console.info(`[reamintiri] ${azi ? 'azi' : 'mâine'} nu e nimic de anunțat`);
    return NextResponse.json({ ok: true, trimis: false, motiv: azi ? 'nimic azi' : 'nimic mâine' });
  }
  if (req.nextUrl.searchParams.get('test') === '1') return NextResponse.json({ ok: true, test: true, reamintiri });
  if (!isPushConfigured()) return NextResponse.json({ ok: false, motiv: 'notificările nu sunt configurate' });

  const rezultate = [];
  for (const r of reamintiri) {
    const deja = await prisma.reminderLog.findUnique({ where: { key: r.key } }).catch(() => null);
    if (deja) {
      rezultate.push({ key: r.key, trimis: false, motiv: 'deja trimis' });
      continue;
    }
    const res = await sendPushToAll({ title: r.title, body: r.body, url: r.url });
    await prisma.reminderLog.create({ data: { key: r.key, title: r.title, sent: res.sent } }).catch(() => null);
    console.info(`[reamintiri] ${r.title} → trimis la ${res.sent}/${res.total}`);
    rezultate.push({ key: r.key, trimis: true, title: r.title, ...res });
  }
  return NextResponse.json({ ok: true, rezultate });
}

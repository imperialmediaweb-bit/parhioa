import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { limitByIp } from '@/lib/rate-limit';
import { isPushEndpoint, isPushKey } from '@/lib/push-endpoint';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** Save a browser's push subscription (public endpoint — no admin auth). */
export async function POST(req: NextRequest) {
  const limited = limitByIp(req, 'push-subscribe', 10, 60_000);
  if (limited) return limited;

  const body: { subscription?: { endpoint?: unknown; keys?: { p256dh?: unknown; auth?: unknown } } } = await req
    .json()
    .catch(() => ({}));
  const endpoint = body.subscription?.endpoint;
  const p256dh = body.subscription?.keys?.p256dh;
  const auth = body.subscription?.keys?.auth;

  if (!isPushEndpoint(endpoint) || !isPushKey(p256dh, 128) || !isPushKey(auth, 64)) {
    return NextResponse.json({ error: 'Abonament invalid' }, { status: 400 });
  }

  const ua = (req.headers.get('user-agent') || '').slice(0, 180);

  await prisma.pushSubscription.upsert({
    where: { endpoint },
    update: { p256dh, auth, ua },
    create: { endpoint, p256dh, auth, ua },
  });

  return NextResponse.json({ ok: true });
}

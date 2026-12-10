import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { limitByIp } from '@/lib/rate-limit';
import { isPushEndpoint } from '@/lib/push-endpoint';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** Remove a browser's push subscription. */
export async function POST(req: NextRequest) {
  const limited = limitByIp(req, 'push-unsubscribe', 10, 60_000);
  if (limited) return limited;

  const body: { endpoint?: unknown } = await req.json().catch(() => ({}));
  const endpoint = body.endpoint;
  if (!isPushEndpoint(endpoint)) {
    return NextResponse.json({ error: 'Lipsește endpoint' }, { status: 400 });
  }
  await prisma.pushSubscription.deleteMany({ where: { endpoint } }).catch(() => {});
  return NextResponse.json({ ok: true });
}

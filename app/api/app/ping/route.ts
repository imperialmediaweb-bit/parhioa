import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { rateLimit, clientIp } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** POST { id, platform } — aplicația instalată a fost deschisă (anonim). */
export async function POST(req: NextRequest) {
  if (!rateLimit(`app-ping:${clientIp(req)}`, 30, 60_000).ok) return NextResponse.json({ ok: false }, { status: 429 });
  const b = await req.json().catch(() => ({}));
  const id = String(b.id || '')
    .replace(/[^a-zA-Z0-9-]/g, '')
    .slice(0, 40);
  if (id.length < 10) return NextResponse.json({ ok: false }, { status: 400 });
  const platform = ['android', 'ios', 'desktop'].includes(b.platform) ? b.platform : null;
  await prisma.appDevice
    .upsert({
      where: { id },
      create: { id, platform },
      update: { opens: { increment: 1 }, lastSeen: new Date(), ...(platform ? { platform } : {}) },
    })
    .catch(() => null);
  return NextResponse.json({ ok: true });
}

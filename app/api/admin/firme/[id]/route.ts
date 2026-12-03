import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdminAuthorized } from '@/lib/admin-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const STATUSES = ['generat', 'semnat', 'platit', 'anulat'];

/** PATCH — admin: schimbă statusul (ex. „plătit”), sursa contractului semnat, nota. */
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminAuthorized(req.nextUrl.searchParams.get('key'))) {
    return NextResponse.json({ error: 'Neautorizat' }, { status: 401 });
  }
  const id = Number(params.id);
  const b = await req.json().catch(() => ({}));
  const data: any = {};
  if (b.status && STATUSES.includes(b.status)) {
    data.status = b.status;
    if (b.status === 'platit') data.paidAt = new Date();
    if (b.status === 'semnat') data.signedAt = new Date();
  }
  if (typeof b.sursaSemnat === 'string') data.sursaSemnat = b.sursaSemnat.slice(0, 20);
  if (typeof b.note === 'string') data.note = b.note.slice(0, 1000);
  const c = await prisma.sponsorshipContract.update({ where: { id }, data });
  return NextResponse.json({ ok: true, status: c.status });
}

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdminAuthorized } from '@/lib/admin-auth';
import type { Prisma } from '@prisma/client';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const STATUSES = ['generat', 'semnat', 'platit', 'anulat'];

/** PATCH — admin: schimbă statusul (ex. „plătit”), sursa contractului semnat, nota. */
export async function PATCH(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  if (!(await isAdminAuthorized(req.nextUrl.searchParams.get('key')))) {
    return NextResponse.json({ error: 'Neautorizat' }, { status: 401 });
  }
  const id = Number(params.id);
  const b = await req.json().catch(() => ({}));
  const data: Prisma.SponsorshipContractUpdateInput = {};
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

/** DELETE — admin: șterge definitiv un contract ANULAT (ex. contracte de test). */
export async function DELETE(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  if (!(await isAdminAuthorized(req.nextUrl.searchParams.get('key')))) {
    return NextResponse.json({ error: 'Neautorizat' }, { status: 401 });
  }
  const id = Number(params.id);
  const c = await prisma.sponsorshipContract.findUnique({ where: { id } });
  if (!c) return NextResponse.json({ ok: true });
  if (c.status !== 'anulat') {
    return NextResponse.json({ error: 'Doar contractele anulate se pot șterge.' }, { status: 400 });
  }
  await prisma.sponsorshipContract.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

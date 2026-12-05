import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdminAuthorized } from '@/lib/admin-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAdminAuthorized(req.nextUrl.searchParams.get('key'))) return NextResponse.json({ error: 'Neautorizat' }, { status: 401 });
  await prisma.specialService.delete({ where: { id: Number(params.id) } }).catch(() => null);
  return NextResponse.json({ ok: true });
}

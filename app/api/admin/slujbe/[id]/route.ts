import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdminAuthorized } from '@/lib/admin-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function DELETE(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  if (!(await isAdminAuthorized(req.nextUrl.searchParams.get('key'))))
    return NextResponse.json({ error: 'Neautorizat' }, { status: 401 });
  await prisma.specialService.delete({ where: { id: Number(params.id) } }).catch(() => null);
  return NextResponse.json({ ok: true });
}

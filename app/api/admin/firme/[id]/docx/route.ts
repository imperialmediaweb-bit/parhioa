import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdminAuthorized } from '@/lib/admin-auth';
import { toContractData, contractFileName } from '@/lib/firme';
import { buildSponsorshipContractDocx } from '@/lib/contract-sponsorizare-docx';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  if (!(await isAdminAuthorized(req.nextUrl.searchParams.get('key')))) {
    return NextResponse.json({ error: 'Neautorizat' }, { status: 401 });
  }
  const c = await prisma.sponsorshipContract.findUnique({ where: { id: Number(params.id) } });
  if (!c) return NextResponse.json({ error: 'Inexistent' }, { status: 404 });
  const docx = await buildSponsorshipContractDocx(toContractData(c));
  return new NextResponse(new Uint8Array(docx), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename="${contractFileName(c).replace(/\.pdf$/, '.docx')}"`,
      'Cache-Control': 'private, no-store',
    },
  });
}

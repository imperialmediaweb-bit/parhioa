import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdminAuthorized } from '@/lib/admin-auth';
import { toContractData, contractFileName } from '@/lib/firme';
import { buildSponsorshipContractPdf } from '@/lib/contract-sponsorizare-pdf';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  if (!(await isAdminAuthorized(req.nextUrl.searchParams.get('key')))) {
    return NextResponse.json({ error: 'Neautorizat' }, { status: 401 });
  }
  const c = await prisma.sponsorshipContract.findUnique({ where: { id: Number(params.id) } });
  if (!c) return NextResponse.json({ error: 'Inexistent' }, { status: 404 });
  const pdf = await buildSponsorshipContractPdf(toContractData(c));
  return new NextResponse(Buffer.from(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${contractFileName(c)}"`,
      'Cache-Control': 'private, no-store',
    },
  });
}

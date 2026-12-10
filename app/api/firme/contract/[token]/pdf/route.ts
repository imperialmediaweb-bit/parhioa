import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { toContractData, contractFileName } from '@/lib/firme';
import { buildSponsorshipContractPdf } from '@/lib/contract-sponsorizare-pdf';
import { limitByIp } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** GET — contractul completat, ca PDF (linkul personal al firmei). */
export async function GET(req: NextRequest, props: { params: Promise<{ token: string }> }) {
  const limited = limitByIp(req, 'contract-pdf', 20, 60_000);
  if (limited) return limited;

  const params = await props.params;
  const c = await prisma.sponsorshipContract.findUnique({ where: { token: params.token } });
  if (!c || c.status === 'anulat') return NextResponse.json({ error: 'Contract inexistent.' }, { status: 404 });
  const pdf = await buildSponsorshipContractPdf(toContractData(c));
  return new NextResponse(Buffer.from(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${contractFileName(c)}"`,
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
}

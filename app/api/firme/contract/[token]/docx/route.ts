import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { toContractData, contractFileName } from '@/lib/firme';
import { buildSponsorshipContractDocx } from '@/lib/contract-sponsorizare-docx';
import { limitByIp } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** GET — contractul completat, ca document Word (linkul personal al firmei). */
export async function GET(req: NextRequest, props: { params: Promise<{ token: string }> }) {
  const limited = limitByIp(req, 'contract-docx', 20, 60_000);
  if (limited) return limited;

  const params = await props.params;
  const c = await prisma.sponsorshipContract.findUnique({ where: { token: params.token } });
  if (!c || c.status === 'anulat') return NextResponse.json({ error: 'Contract inexistent.' }, { status: 404 });
  const docx = await buildSponsorshipContractDocx(toContractData(c));
  return new NextResponse(new Uint8Array(docx), {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'Content-Disposition': `attachment; filename="${contractFileName(c).replace(/\.pdf$/, '.docx')}"`,
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
}

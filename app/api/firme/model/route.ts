import { NextRequest, NextResponse } from 'next/server';
import { buildSponsorshipContractPdf, type ContractData } from '@/lib/contract-sponsorizare-pdf';
import { buildSponsorshipContractDocx } from '@/lib/contract-sponsorizare-docx';
import { limitByIp } from '@/lib/rate-limit';

export const runtime = 'nodejs';
export const revalidate = 86400;

const GOL: ContractData = {
  gol: true,
  nr: '........',
  data: new Date(),
  suma: 0,
  firma: {
    denumire: '',
    localitate: '',
    strada: '',
    numar: '',
    regCom: '',
    cif: '',
    iban: '',
    banca: '',
    email: '',
    reprezentant: '',
  },
};

/** GET /api/firme/model?format=pdf|docx — contractul gol, de completat de mână. */
export async function GET(req: NextRequest) {
  const limited = limitByIp(req, 'contract-model', 20, 60_000);
  if (limited) return limited;

  const word = req.nextUrl.searchParams.get('format') === 'docx';
  const data = { ...GOL, data: new Date() };
  if (word) {
    const docx = await buildSponsorshipContractDocx(data);
    return new NextResponse(new Uint8Array(docx), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': 'attachment; filename="Contract-sponsorizare-Parohia-Sf-Teodora.docx"',
        'Cache-Control': 'public, max-age=86400',
      },
    });
  }
  const pdf = await buildSponsorshipContractPdf(data);
  return new NextResponse(Buffer.from(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="Contract-sponsorizare-Parohia-Sf-Teodora.pdf"',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}

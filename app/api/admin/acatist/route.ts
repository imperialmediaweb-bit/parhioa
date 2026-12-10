import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdminAuthorized } from '@/lib/admin-auth';
import { uniqueFirstNames, buildAcatistHtml, prenumeDinText, type TipPomelnic } from '@/lib/acatist';
import { buildAcatistPdf } from '@/lib/acatist-pdf';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * Printable acatist as a normal same-tab HTML page (works in in-app browsers
 * like WhatsApp, which block window.open popups). Auth via admin cookie or ?key.
 */
export async function GET(req: NextRequest) {
  const key = req.nextUrl.searchParams.get('key');
  if (!(await isAdminAuthorized(key))) {
    return new NextResponse('Acces refuzat', { status: 403 });
  }

  const period = req.nextUrl.searchParams.get('period') || 'all';

  const now = new Date();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - 7);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  let gte: Date | undefined;
  let label: string | undefined;
  if (period === 'week') {
    gte = weekStart;
    label = 'Săptămâna aceasta';
  } else if (period === 'month') {
    gte = monthStart;
    label = 'Luna aceasta';
  } else {
    label = 'Toți ctitorii';
  }

  const tip: TipPomelnic = req.nextUrl.searchParams.get('tip') === 'adormiti' ? 'adormiti' : 'vii';
  const donations = await prisma.donation
    .findMany({
      where: {
        status: { in: ['completed', 'self_reported_bank'] },
        ...(gte ? { createdAt: { gte } } : {}),
      },
      include: { donor: true },
      take: 2000,
    })
    .catch(() => [] as any[]);

  // Vii: prenumele scrise de donator; dacă nu a scris, prenumele din numele lui.
  // Adormiți: doar prenumele scrise de donator pentru cei adormiți.
  const names =
    tip === 'adormiti'
      ? Array.from(new Set(donations.flatMap((d: any) => prenumeDinText(d.pomenireAdormiti)))).sort((a, b) =>
          a.localeCompare(b, 'ro'),
        )
      : Array.from(
          new Set(
            donations.flatMap((d: any) =>
              d.pomenireVii ? prenumeDinText(d.pomenireVii) : d.donor?.name ? uniqueFirstNames([d.donor.name]) : [],
            ),
          ),
        ).sort((a, b) => a.localeCompare(b, 'ro'));

  // Direct PDF download — works everywhere, incl. WhatsApp's in-app browser.
  if (req.nextUrl.searchParams.get('format') === 'pdf') {
    try {
      const pdf = await buildAcatistPdf(names, label, tip);
      const slug = (period || 'toti').replace(/[^a-z0-9]/gi, '');
      return new NextResponse(Buffer.from(pdf), {
        status: 200,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="${tip === 'adormiti' ? 'Pomelnic-adormiti' : 'Acatist'}-${slug}.pdf"`,
          'Cache-Control': 'no-store',
        },
      });
    } catch (err) {
      console.error('[acatist] pdf failed', err);
      // fall through to HTML on failure
    }
  }

  const pdfUrl = `/api/admin/acatist?period=${encodeURIComponent(period)}&tip=${tip}${
    key ? `&key=${encodeURIComponent(key)}` : ''
  }&format=pdf`;
  const html = buildAcatistHtml(names, label, pdfUrl, tip);
  return new NextResponse(html, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}

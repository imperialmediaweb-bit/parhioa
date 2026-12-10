import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isAdminAuthorized } from '@/lib/admin-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** GET — admin: contractul semnat încărcat de firmă. */
export async function GET(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  if (!(await isAdminAuthorized(req.nextUrl.searchParams.get('key')))) {
    return NextResponse.json({ error: 'Neautorizat' }, { status: 401 });
  }
  const f = await prisma.sponsorshipSignedFile.findUnique({ where: { contractId: Number(params.id) } });
  if (!f) return NextResponse.json({ error: 'Nu a fost încărcat.' }, { status: 404 });
  return new NextResponse(Buffer.from(f.data), {
    headers: {
      'Content-Type': f.mime,
      'Content-Disposition': `inline; filename="${f.filename}"`,
      'Cache-Control': 'private, no-store',
    },
  });
}

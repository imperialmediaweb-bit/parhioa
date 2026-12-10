import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { rateLimit, clientIp } from '@/lib/rate-limit';
import { notifyParishContract } from '@/lib/email';
import { SITE_URL } from '@/lib/site';
import { detectUploadKind, UPLOAD_MIME } from '@/lib/file-signature';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX = 12 * 1024 * 1024; // 12 MB
const OK_TYPES: Record<string, string> = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/heic': 'heic',
  'image/webp': 'webp',
};

/** POST (multipart, câmpul „file”) — firma încarcă contractul semnat și ștampilat. */
export async function POST(req: NextRequest, props: { params: Promise<{ token: string }> }) {
  const params = await props.params;
  if (!rateLimit(`upload:${clientIp(req)}`, 10, 10 * 60_000).ok) {
    return NextResponse.json({ error: 'Prea multe încercări. Reîncercați peste câteva minute.' }, { status: 429 });
  }
  const c = await prisma.sponsorshipContract.findUnique({ where: { token: params.token } });
  if (!c || c.status === 'anulat') return NextResponse.json({ error: 'Contract inexistent.' }, { status: 404 });

  const form = await req.formData().catch(() => null);
  const file = form?.get('file');
  if (!file || typeof file === 'string') return NextResponse.json({ error: 'Alegeți fișierul.' }, { status: 400 });
  const ext = OK_TYPES[file.type];
  if (!ext) return NextResponse.json({ error: 'Trimiteți un PDF sau o poză (JPG/PNG).' }, { status: 400 });
  if (file.size > MAX) return NextResponse.json({ error: 'Fișierul e prea mare (maxim 12 MB).' }, { status: 400 });

  const data = Buffer.from(await file.arrayBuffer());
  // conținutul trebuie să fie chiar PDF/poză, indiferent ce declară browserul
  const kind = detectUploadKind(data);
  if (!kind) return NextResponse.json({ error: 'Trimiteți un PDF sau o poză (JPG/PNG).' }, { status: 400 });
  const mime = UPLOAD_MIME[kind];
  const filename = `Contract-${c.nr}-semnat.${kind}`;
  await prisma.sponsorshipSignedFile.upsert({
    where: { contractId: c.id },
    create: { contractId: c.id, filename, mime, size: data.length, data },
    update: { filename, mime, size: data.length, data, createdAt: new Date() },
  });
  await prisma.sponsorshipContract.update({
    where: { id: c.id },
    data: {
      status: c.status === 'platit' ? 'platit' : 'semnat',
      sursaSemnat: 'site',
      signedAt: new Date(),
    },
  });

  try {
    await notifyParishContract(
      'semnat',
      {
        nr: c.nr!,
        denumire: c.denumire,
        cui: c.cui,
        suma: c.suma,
        email: c.email,
        telefon: c.telefon,
        reprezentant: c.reprezentant,
        link: `${SITE_URL}/firme/contract/${c.token}`,
        adminLink: `${SITE_URL}/admin/firme`,
      },
      data.length <= 10 * 1024 * 1024 ? { filename, content: data } : undefined,
    );
  } catch {}

  return NextResponse.json({ ok: true });
}

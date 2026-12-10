import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { rateLimit, clientIp } from '@/lib/rate-limit';
import { normalizeCui, fixDiacritice, faraPrefixStrada } from '@/lib/anaf';
import { newToken, contractNr, toContractData, contractFileName } from '@/lib/firme';
import { buildSponsorshipContractPdf } from '@/lib/contract-sponsorizare-pdf';
import { sendContractToFirm, notifyParishContract } from '@/lib/email';
import { SITE_URL } from '@/lib/site';
import { bancaDinIban } from '@/lib/banci';
import type { JsonObject } from '@/lib/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const s = (v: unknown, max = 160) => fixDiacritice(String(v ?? '')).slice(0, max);

/** POST /api/firme/contract — creează contractul firmei și întoarce linkul personal. */
export async function POST(req: NextRequest) {
  if (!rateLimit(`contract:${clientIp(req)}`, 6, 10 * 60_000).ok) {
    return NextResponse.json(
      { error: 'Prea multe contracte într-un timp scurt. Reîncercați peste câteva minute.' },
      { status: 429 },
    );
  }
  let b: JsonObject;
  try {
    b = (await req.json()) as JsonObject;
  } catch {
    return NextResponse.json({ error: 'Date invalide.' }, { status: 400 });
  }
  if (b.website) return NextResponse.json({ ok: true }); // capcană pentru roboți

  const cuiDigits = normalizeCui(b.cui);
  const cif = s(b.cif, 14) || cuiDigits;
  const denumire = s(b.denumire, 200);
  const email = s(b.email, 160).toLowerCase();
  const suma = Math.round(
    Number(
      String(b.suma ?? '')
        .replace(/[^\d.,]/g, '')
        .replace(',', '.'),
    ),
  );

  const errors: string[] = [];
  if (cuiDigits.length < 2 || cuiDigits.length > 10) errors.push('CUI-ul nu este valid.');
  if (denumire.length < 2) errors.push('Completați denumirea firmei.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Adresa de e-mail nu este validă.');
  if (!Number.isFinite(suma) || suma < 50 || suma > 50_000_000) errors.push('Suma trebuie să fie de cel puțin 50 lei.');
  if (errors.length) return NextResponse.json({ error: errors.join(' ') }, { status: 400 });

  const created = await prisma.sponsorshipContract.create({
    data: {
      token: newToken(),
      cui: cif,
      denumire,
      localitate: s(b.localitate) || null,
      judet: s(b.judet, 80) || null,
      strada: faraPrefixStrada(s(b.strada)) || null,
      numar: s(b.numar, 40) || null,
      regCom: s(b.regCom, 60) || null,
      iban: s(b.iban, 40).replace(/\s+/g, '').toUpperCase() || null,
      banca: s(b.banca, 80) || bancaDinIban(String(b.iban || '')) || null,
      email,
      telefon: s(b.telefon, 40) || null,
      reprezentant: s(b.reprezentant, 120) || null,
      functie: s(b.functie, 60) || null,
      suma,
    },
  });
  const c = await prisma.sponsorshipContract.update({
    where: { id: created.id },
    data: { nr: contractNr(created.id, created.createdAt) },
  });

  const link = `${SITE_URL}/firme/contract/${c.token}`;
  const info = {
    nr: c.nr!,
    denumire: c.denumire,
    cui: c.cui,
    suma: c.suma,
    email: c.email,
    telefon: c.telefon,
    reprezentant: c.reprezentant,
    link,
  };
  try {
    const pdf = await buildSponsorshipContractPdf(toContractData(c));
    await Promise.all([
      sendContractToFirm(info, pdf, contractFileName(c)),
      notifyParishContract('nou', { ...info, adminLink: `${SITE_URL}/admin/firme` }),
    ]);
  } catch (err) {
    console.error('[firme] email after create failed:', err);
  }

  return NextResponse.json({ ok: true, token: c.token, nr: c.nr });
}

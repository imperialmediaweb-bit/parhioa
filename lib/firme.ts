import { randomBytes } from 'crypto';
import { prisma } from './prisma';
import type { ContractData } from './contract-sponsorizare-pdf';

/** WhatsApp-ul și e-mailul unde vin contractele semnate (din anunțul parohiei). */
export const PAROH_WHATSAPP = '40754857903';
export const PAROH_TELEFON = '0754 857 903';
export const PAROHIE_EMAIL = 'parohiasfantateodora@gmail.com';

export const STATUS_LABEL: Record<string, string> = {
  generat: 'Contract generat',
  semnat: 'Semnat — primit',
  platit: 'Plătit',
  anulat: 'Anulat',
};

export function newToken(): string {
  return randomBytes(18).toString('base64url');
}

export function contractNr(id: number, d: Date): string {
  return `F-${d.getFullYear()}-${String(id).padStart(3, '0')}`;
}

type Row = NonNullable<Awaited<ReturnType<typeof prisma.sponsorshipContract.findUnique>>>;

export function toContractData(c: Row): ContractData {
  return {
    nr: c.nr || String(c.id),
    data: c.createdAt,
    suma: c.suma,
    firma: {
      denumire: c.denumire,
      localitate: c.localitate || '',
      judet: c.judet || '',
      strada: c.strada || '',
      numar: c.numar || '',
      regCom: c.regCom || '',
      cif: c.cui,
      iban: c.iban || '',
      banca: c.banca || '',
      email: c.email,
      reprezentant: c.reprezentant || '',
      functie: c.functie || '',
    },
  };
}

export function contractFileName(c: { nr: string | null; denumire: string }): string {
  const firm = c.denumire
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  return `Contract-sponsorizare-${c.nr || 'parohie'}-${firm || 'firma'}.pdf`;
}

/** Mesajul gata scris pentru WhatsApp către părinte. */
export function whatsappLink(c: { nr: string | null; denumire: string; suma: number }): string {
  const text = `Bună ziua, părinte! Vă trimit contractul de sponsorizare nr. ${c.nr} semnat și ștampilat, de la ${c.denumire}, pentru suma de ${c.suma.toLocaleString('ro-RO')} lei. Atașez documentul aici.`;
  return `https://wa.me/${PAROH_WHATSAPP}?text=${encodeURIComponent(text)}`;
}

export function mailtoLink(c: { nr: string | null; denumire: string; suma: number }): string {
  const subject = `Contract de sponsorizare nr. ${c.nr} — ${c.denumire}`;
  const body = `Bună ziua, părinte!\n\nVă trimit atașat contractul de sponsorizare nr. ${c.nr}, semnat și ștampilat, de la ${c.denumire}, pentru suma de ${c.suma.toLocaleString('ro-RO')} lei.\n\nCu respect,`;
  return `mailto:${PAROHIE_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

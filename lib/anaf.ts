/**
 * Date firmă de la ANAF (serviciul public „Plătitori TVA”, v9), după CUI.
 * Întoarce câmpurile de care are nevoie contractul de sponsorizare.
 * Administratorul NU apare la ANAF — îl completează firma.
 */
export type AnafFirma = {
  cui: string;
  cif: string; // cu „RO” în față dacă e plătitoare de TVA
  denumire: string;
  localitate: string;
  judet: string;
  strada: string;
  numar: string;
  adresaCompleta: string;
  regCom: string;
  telefon: string;
  iban: string;
  activa: boolean;
};

const ANAF_URL = 'https://webservicesp.anaf.ro/api/PlatitorTvaRest/v9/tva';

/** ANAF folosește uneori sedilă (Ş, Ţ); trecem la virgulă (Ș, Ț), ca în română corectă. */
export function fixDiacritice(s: string): string {
  return (s || '')
    .replace(/Ş/g, 'Ș')
    .replace(/ş/g, 'ș')
    .replace(/Ţ/g, 'Ț')
    .replace(/ţ/g, 'ț')
    .replace(/\s+/g, ' ')
    .trim();
}

/** „SÁT X MUN. BOTOŞANI” → „Mun. Botoșani”; „Str. Pacea” rămâne. */
function curata(s: string): string {
  return fixDiacritice(s);
}

/** Scoate „Str.”, „Strada”, „Bd.” ca să nu apară „Strada Str. X” în contract. */
export function faraPrefixStrada(s: string): string {
  return fixDiacritice(s).replace(/^(str\.?|strada)\s+/i, '');
}

export function normalizeCui(raw: unknown): string {
  return String(raw || '')
    .toUpperCase()
    .replace(/^RO/, '')
    .replace(/\D/g, '');
}

export async function lookupAnaf(rawCui: string): Promise<AnafFirma | null> {
  const cui = normalizeCui(rawCui);
  if (cui.length < 2 || cui.length > 10) return null;
  const today = new Date().toISOString().slice(0, 10);
  const res = await fetch(ANAF_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify([{ cui: Number(cui), data: today }]),
    signal: AbortSignal.timeout(8000),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`ANAF ${res.status}`);
  const data = await res.json();
  const f = data?.found?.[0];
  const g = f?.date_generale;
  if (!g?.denumire) return null;
  const a = f.adresa_sediu_social || {};
  const vat = f.inregistrare_scop_Tva?.scpTVA === true;
  return {
    cui,
    cif: vat ? `RO${cui}` : cui,
    denumire: curata(g.denumire),
    localitate: curata(a.sdenumire_Localitate || ''),
    judet: curata(a.sdenumire_Judet || ''),
    strada: faraPrefixStrada(a.sdenumire_Strada || ''),
    numar: curata(a.snumar_Strada || ''),
    adresaCompleta: curata(g.adresa || ''),
    regCom: curata(g.nrRegCom || ''),
    telefon: curata(g.telefon || ''),
    iban: curata(g.iban || ''),
    activa: !(f.stare_inactiv?.statusInactivi === true),
  };
}

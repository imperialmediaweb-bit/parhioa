/**
 * Programul săptămânal al slujbelor (un singur loc pentru site și aplicație)
 * + calculul „următoarei slujbe”, în ora României.
 */
export type Service = { time: string; name: string; place?: string };

/** Programul săptămânal din decembrie, dat de părintele Cătălin (luni–miercuri: fără slujbe). */
export const WEEK: { day: string; services: Service[] }[] = [
  { day: 'Luni', services: [] },
  { day: 'Marți', services: [] },
  { day: 'Miercuri', services: [] },
  { day: 'Joi', services: [] },
  {
    day: 'Vineri',
    services: [{ time: '08:30', name: 'Aghiasma Mică și Sfântul Maslu' }],
  },
  {
    day: 'Sâmbătă',
    services: [
      { time: '07:30', name: 'Sfânta Liturghie' },
      { time: '09:30', name: 'Pomenirea celor adormiți' },
    ],
  },
  { day: 'Duminică', services: [{ time: '08:00', name: 'Utrenia și Sfânta Liturghie' }] },
];

export const LOC_SLUJBE = {
  nume: 'Biserica „Buna-Vestire”',
  adresa: 'Str. Primăverii nr. 20, Botoșani',
  harta:
    'https://www.google.com/maps/search/?api=1&query=Biserica+Buna-Vestire+Strada+Prim%C4%83verii+20+Boto%C8%99ani',
};

const DAY_INDEX: Record<string, number> = {
  Duminică: 0,
  Luni: 1,
  Marți: 2,
  Miercuri: 3,
  Joi: 4,
  Vineri: 5,
  Sâmbătă: 6,
};

/** Slujbă specială (privegheri, sărbători) adăugată de părinte în admin. */
export type Special = { date: string; time: string; name: string; place?: string | null };

/** Ora, ziua și data curente în România (indiferent de fusul telefonului/serverului). */
export function nowInRomania(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Bucharest',
    weekday: 'short',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value || '';
  const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  return {
    wd,
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
    date: `${get('year')}-${get('month')}-${get('day')}`,
  };
}

/** Data (AAAA-LL-ZZ) de peste `add` zile, după calendarul României. */
export function dataPeste(add: number, now = new Date()): string {
  const { date } = nowInRomania(now);
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + add);
  return d.toISOString().slice(0, 10);
}

export type NextService = {
  day: string;
  time: string;
  name: string;
  place?: string | null;
  inMinutes: number;
  azi: boolean;
  maine: boolean;
  speciala?: boolean;
};

const ZILE = ['Duminică', 'Luni', 'Marți', 'Miercuri', 'Joi', 'Vineri', 'Sâmbătă'];

/** Zile în care nu se ține programul săptămânal (ex. 1 ianuarie: fără Maslu). */
const FARA_PROGRAM = new Set(['2027-01-01']);

/** Slujbe speciale anunțate de părinte, pe lângă cele puse în admin. */
const SPECIALE_FIXE: Special[] = [
  { date: '2026-12-31', time: '22:00', name: 'Slujba trecerii dintre ani' },
  { date: '2027-01-01', time: '08:00', name: 'Utrenia și Sfânta și Dumnezeiasca Liturghie' },
];

/** Slujbele unei zile: cele din programul săptămânal + cele speciale din ziua aceea (ordonate după oră). */
export function slujbeleZilei(add: number, specials: Special[] = [], now = new Date()) {
  const { wd } = nowInRomania(now);
  const d = (wd + add) % 7;
  const date = dataPeste(add, now);
  const fixe = (FARA_PROGRAM.has(date) ? [] : WEEK.find((w) => DAY_INDEX[w.day] === d)?.services || []).map((s) => ({
    time: s.time,
    name: s.name,
    place: (s.place || null) as string | null,
    speciala: false,
  }));
  const toate = [
    ...specials,
    ...SPECIALE_FIXE.filter((f) => !specials.some((s) => s.date === f.date && s.time === f.time)),
  ];
  const spec = toate
    .filter((s) => s.date === date)
    .map((s) => ({ time: s.time, name: s.name, place: s.place || null, speciala: true }));
  return { day: ZILE[d], date, list: [...spec, ...fixe].sort((a, b) => a.time.localeCompare(b.time)) };
}

/** Următoarea slujbă (din program sau specială), cu câte minute mai e până la ea. */
export function nextService(now = new Date(), specials: Special[] = []): NextService | null {
  const { minutes } = nowInRomania(now);
  for (let add = 0; add < 8; add++) {
    const zi = slujbeleZilei(add, specials, now);
    for (const s of zi.list) {
      const [h, m] = s.time.split(':').map(Number);
      const inMinutes = add * 1440 + h * 60 + m - minutes;
      if (inMinutes >= 0)
        return {
          day: zi.day,
          time: s.time,
          name: s.name,
          place: s.place,
          inMinutes,
          azi: add === 0,
          maine: add === 1,
          speciala: s.speciala,
        };
    }
  }
  return null;
}

/** Seara dinainte: tot ce e dimineața (înainte de ora 12); ce e după-amiază se anunță în aceeași zi, la ora 10. */
const deReamintit = (time: string) => time < '12:00';

/**
 * Reamintirea pentru mâine (sau null dacă mâine nu e nimic de anunțat):
 * slujbele speciale au prioritate, apoi Liturghia de duminică și Maslul.
 */
export function reamintirePentruMaine(specials: Special[] = [], now = new Date()) {
  const zi = slujbeleZilei(1, specials, now);
  const deAnuntat = zi.list.filter((s) => s.speciala || deReamintit(s.time));
  if (!deAnuntat.length) return null;
  const principala = deAnuntat.find((s) => s.speciala) || deAnuntat[0];
  const loc = principala.place || LOC_SLUJBE.nume;
  const altele = deAnuntat.filter((s) => s !== principala).map((s) => `${s.name} la ${s.time}`);
  return {
    key: zi.date,
    title: `Mâine, ${zi.day.toLowerCase()}: ${principala.name}`,
    body: `${principala.name} la ora ${principala.time}, ${loc}.${altele.length ? ` Și: ${altele.join(', ')}.` : ''} Vă așteptăm cu drag! ☩`,
  };
}

/**
 * Notificarea de dimineață (ora 10) pentru tot ce e azi după ora 12:00:
 * din program (ex. spovedania de la 16:00) și slujbele speciale puse de părinte.
 */
export function reamintirePentruAzi(specials: Special[] = [], now = new Date()) {
  const zi = slujbeleZilei(0, specials, now);
  const dupaAmiaza = zi.list.filter((s) => s.time >= '12:00');
  if (!dupaAmiaza.length) return null;
  const p = dupaAmiaza[0];
  const altele = dupaAmiaza.slice(1).map((s) => `${s.name} la ${s.time}`);
  return {
    key: `${zi.date}-azi`,
    title: `Astăzi: ${p.name}`,
    body: `De la ora ${p.time}, ${p.place || LOC_SLUJBE.nume}.${altele.length ? ` Și: ${altele.join(', ')}.` : ''} Vă așteptăm cu drag! ☩`,
  };
}

/** „peste 2 zile și 5 ore” / „peste 40 de minute”. */
export function catMaiEste(min: number): string {
  if (min < 1) return 'acum';
  const zile = Math.floor(min / 1440);
  const ore = Math.floor((min % 1440) / 60);
  const minute = min % 60;
  const plural = (n: number, s: string, p: string) => `${n} ${n === 1 ? s : n < 20 ? p : `de ${p}`}`;
  if (zile > 0) return `peste ${plural(zile, 'zi', 'zile')}${ore ? ` și ${plural(ore, 'oră', 'ore')}` : ''}`;
  if (ore > 0) return `peste ${plural(ore, 'oră', 'ore')}${minute ? ` și ${plural(minute, 'minut', 'minute')}` : ''}`;
  return `peste ${plural(minute, 'minut', 'minute')}`;
}

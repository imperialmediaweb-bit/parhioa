/**
 * Programul cu Ajunul Nașterii Domnului: pe ce străzi și la ce oră vine părintele
 * (din anunțul de pe Facebook). Pagina /ajunul, banda de pe prima pagină și
 * notificările (seara dinainte și dimineața zilei) citesc toate de aici.
 */
import { dataPeste } from './program-slujbe';

export type Interval = { start: string; end: string; locuri: string[] };
export type ZiAjun = { date: string; titlu: string; zi: string; intervale: Interval[] };

export const AJUNUL_AN = 2026;

export const AJUNUL: ZiAjun[] = [
  {
    date: '2026-12-21',
    titlu: 'Ziua I',
    zi: 'Luni, 21 decembrie',
    intervale: [
      { start: '10:00', end: '12:00', locuri: ['Primăverii nr. 2, scările A, B, C și D', 'Casa fam. Mihalache'] },
      { start: '11:00', end: '13:00', locuri: ['Primăverii nr. 4, scările A și B', 'Elie Radu nr. 2'] },
      {
        start: '13:00',
        end: '16:00',
        locuri: ['Elie Radu nr. 4, scările A și B', 'Primăverii nr. 6, scările A și B', 'Elie Radu nr. 6, 8 și 16'],
      },
      { start: '16:00', end: '18:00', locuri: ['Elie Radu nr. 10, 12 și 14'] },
      { start: '17:30', end: '20:00', locuri: ['Primăverii nr. 8, scările A, B și C'] },
    ],
  },
  {
    date: '2026-12-22',
    titlu: 'Ziua II',
    zi: 'Marți, 22 decembrie',
    intervale: [
      { start: '10:30', end: '13:30', locuri: ['Casa fam. Epure', 'Elie Radu nr. 18, 20, 22, 24, 26 și 28'] },
      { start: '13:00', end: '16:30', locuri: ['Elie Radu nr. 30, 32, 34 și 36', 'Aleea Nucului nr. 6 și 8'] },
      { start: '16:00', end: '17:30', locuri: ['Aleea Nucului nr. 2 și 4'] },
      { start: '17:00', end: '20:30', locuri: ['Primăverii nr. 10, scările A, B și C'] },
    ],
  },
  {
    date: '2026-12-23',
    titlu: 'Ziua III',
    zi: 'Miercuri, 23 decembrie',
    intervale: [
      { start: '11:00', end: '12:30', locuri: ['Aleea Parcului nr. 2 și 6'] },
      { start: '12:00', end: '14:00', locuri: ['Aleea Parcului nr. 4, scările A, B și C'] },
      {
        start: '13:30',
        end: '17:00',
        locuri: [
          'Aleea Parcului nr. 1, scările A și B',
          'Aleea Nucului nr. 10',
          'Aleea Nucului nr. 12, scările A și B',
        ],
      },
      {
        start: '16:30',
        end: '19:00',
        locuri: ['Aleea Nucului nr. 3', 'Aleea Nucului nr. 5, scările A și B', 'Aleea Nucului nr. 14'],
      },
      { start: '18:00', end: '20:30', locuri: ['Aleea Parcului nr. 8', 'Aleea Parcului nr. 10, scările A și B'] },
    ],
  },
  {
    date: '2026-12-24',
    titlu: 'Ziua IV',
    zi: 'Joi, 24 decembrie',
    intervale: [
      { start: '10:00', end: '12:00', locuri: ['Aleea Nucului nr. 1, scările A și B'] },
      { start: '11:00', end: '13:00', locuri: ['Aleea Nucului nr. 1, scările C și D'] },
      { start: '12:00', end: '14:30', locuri: ['Primăverii nr. 12, scările A, B, C și D'] },
      {
        start: '14:00',
        end: '16:30',
        locuri: ['Aleea Scurtă nr. 1, scările A și B', 'Aleea Scurtă nr. 2, scările A și B'],
      },
    ],
  },
];

/** Banda de pe prima pagină stă până după ultima zi. */
export function ajunulInDesfasurare(now = new Date()): boolean {
  const azi = dataPeste(0, now);
  return AJUNUL.length > 0 && azi <= AJUNUL[AJUNUL.length - 1].date;
}

const URL = '/ajunul';
const MAX_BODY = 300;

/** „Primăverii nr. 6, scările A și B” → „Primăverii 6”: în notificare încap doar străzile. */
function scurt(loc: string): string {
  return loc.replace(/, scările? .*$/, '').replace(/\bnr\.\s*/g, '');
}

function rezumat(zi: ZiAjun): string {
  const text = `${zi.intervale.map((i) => `${i.start} ${i.locuri.map(scurt).join(', ')}`).join(' · ')}.`;
  return text.length <= MAX_BODY - 40 ? text : `${text.slice(0, MAX_BODY - 60).replace(/[ ,·]+[^ ,·]*$/, '')}…`;
}

/** Notificarea de seară: unde vine părintele mâine. */
export function ajunulMaine(now = new Date()) {
  const zi = AJUNUL.find((v) => v.date === dataPeste(1, now));
  if (!zi) return null;
  return {
    key: `ajunul-${zi.date}-seara`,
    title: `Mâine (${zi.zi.toLowerCase()}) părintele vine cu Ajunul`,
    body: `${rezumat(zi)} Programul complet pe site.`,
    url: URL,
  };
}

/** Notificarea de dimineață: unde vine părintele azi. */
export function ajunulAzi(now = new Date()) {
  const zi = AJUNUL.find((v) => v.date === dataPeste(0, now));
  if (!zi) return null;
  return {
    key: `ajunul-${zi.date}-azi`,
    title: `Astăzi părintele vine cu Ajunul (${zi.titlu})`,
    body: `${rezumat(zi)} Hristos Se naște! ☩`,
    url: URL,
  };
}

/** Anunțul că programul e pe site: pleacă o singură dată, cu prima rulare a reamintirilor. */
export function anuntAjunul(now = new Date()) {
  if (!ajunulInDesfasurare(now)) return null;
  return {
    key: `ajunul-${AJUNUL_AN}-anunt`,
    title: 'Părintele vine cu Ajunul',
    body: 'Programul cu Ajunul Nașterii Domnului e în aplicație. Căutați-vă strada și vedeți ziua și ora la care vine părintele. Hristos Se naște! ☩',
    url: URL,
  };
}

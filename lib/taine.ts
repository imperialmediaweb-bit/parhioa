import { PAROH_TELEFON } from '@/lib/firme';
import type { Flacara } from '@/components/taine/flacari';

/** Sfintele Taine și slujbele parohiei: date comune pentru pagina mare și paginile fiecărei slujbe. */
export const TEL = PAROH_TELEFON.replace(/\s/g, '');
export const WA = (text: string) => `https://wa.me/4${TEL}?text=${encodeURIComponent(text)}`;

export type Taina = {
  id: string;
  flacari?: Flacara[];
  ratio?: number;
  img: string;
  alt: string;
  detail?: string;
  detailAlt?: string;
  titlu: string;
  subtitlu: string;
  simbol: string;
  text: string;
  acte?: string[];
  aduceti?: string[];
  cand?: string;
  mesaj: string;
};

export const TAINE: Taina[] = [
  {
    id: 'botez',
    flacari: [
      [54.4, 57.5, 2.2],
      [59.7, 55, 2.2],
      [65.1, 57.2, 2.2],
      [87.8, 25.8, 2.2],
      [75.9, 9.5, 1.2],
      [62.4, 34.7, 1],
    ],
    img: '/taine/botez.webp',
    alt: 'Botez ortodox: pruncul deasupra cristelniței',
    detail: '/taine/lumanare.webp',
    detailAlt: 'Lumânarea de botez și trusoul',
    titlu: 'Sfântul Botez',
    subtitlu: 'Nașterea din nou, prin apă și prin Duh',
    simbol: '✢',
    text: 'Prin Sfânta Taină a Botezului, pruncul se naște duhovnicește din apă și din Duh Sfânt, se îmbracă în Hristos, devine fiu al lui Dumnezeu după har și mădular al Sfintei Biserici, pășind pe calea mântuirii.\nSfânta Taină a Botezului se poate săvârși în orice zi a anului, cu programare prealabilă, de comun acord cu preotul paroh.',
    acte: ['Certificatul de naștere al copilului (copie)'],
    aduceti: ['Lumânarea de botez', 'Trusoul: cămășuța albă, prosopul și scutecul', 'Un prosop pentru preot'],
    mesaj: 'Bună ziua, părinte! Aș dori să programez un botez.',
  },
  {
    id: 'cununie',
    flacari: [
      [45.4, 43.4, 2.4],
      [87, 44.4, 2.4],
      [16.7, 11.7, 1.6],
      [86.3, 15, 1.6],
      [41.7, 33.3, 1.3],
      [50.5, 33, 1.3],
      [33, 30, 1.1],
    ],
    ratio: 0.6667,
    img: '/taine/cununie-v.webp',
    alt: 'Miri cu cununiile pe cap, în fața catapetesmei',
    detail: '/taine/verighete.webp',
    detailAlt: 'Verighetele pe Sfânta Evanghelie, lângă cununii',
    titlu: 'Taina Cununiei',
    subtitlu: 'Binecuvântarea familiei creștine',
    simbol: '♁',
    text: 'Mirii se pregătesc prin spovedanie și împărtășanie. Cununia religioasă se face după cea civilă. În posturi nu se fac cununii, așa că e bine să vorbiți cu părintele din timp.',
    acte: ['Certificatul de căsătorie civilă (copie)'],
    aduceti: ['Lumânările de cununie', 'Verighetele', 'O sticlă cu vin'],
    mesaj: 'Bună ziua, părinte! Aș dori să vorbim despre o cununie religioasă.',
  },
  {
    id: 'spovedanie',
    flacari: [
      [78.1, 6.7, 1.6],
      [24.4, 18.8, 1.5],
      [27.2, 22.5, 1.5],
      [29.1, 24.2, 1.4],
      [24.7, 26.7, 1.3],
    ],
    img: '/taine/spovedanie.webp',
    alt: 'Spovedanie sub epitrahil',
    detail: '/taine/impartasanie.webp',
    detailAlt: 'Sfântul Potir',
    titlu: 'Spovedania și Împărtășania',
    subtitlu: 'Taina pocăinței și a iertării',
    simbol: '☦',
    text: 'Părintele Cătălin Ailenei spovedește în casa de prăznuire din curtea Bisericii „Buna-Vestire”. Pentru Sfânta Împărtășanie vă pregătiți cu post, rugăciune și spovedanie.',
    cand: 'Joi, vineri și sâmbătă, de la ora 16:00',
    mesaj: 'Bună ziua, părinte! Aș dori să mă spovedesc.',
  },
  {
    id: 'maslu',
    flacari: [
      [27.6, 25.3, 2],
      [31.1, 26.7, 2],
      [34.8, 25, 2],
      [38.1, 23, 2.1],
      [40.2, 28.3, 1.9],
      [43.4, 25, 2],
      [46.8, 26.3, 2],
      [9.8, 22, 1.1],
      [11.1, 32.5, 1.1],
      [51.9, 28.7, 1.1],
      [64.8, 28.3, 1.1],
      [71.7, 30.5, 1.1],
      [28.9, 2.3, 1.2],
    ],
    img: '/taine/maslu.webp',
    alt: 'Sfântul Maslu: șapte lumânări, untdelemn și Evanghelia',
    titlu: 'Sfântul Maslu',
    subtitlu: 'Taina vindecării sufletului și a trupului',
    simbol: '✚',
    text: 'Maslul se săvârșește împreună cu slujba Aghiasmei Mici, în Biserica „Buna-Vestire”. Pentru bolnavii care nu pot veni, părintele vine și acasă.',
    cand: 'În fiecare vineri, de la ora 8:30',
    aduceti: ['Pomelnic cu numele celor vii', 'Ulei, făină și o lumânare (după obicei)'],
    mesaj: 'Bună ziua, părinte! Aș dori un Maslu acasă, pentru un bolnav.',
  },
  {
    id: 'parastase',
    flacari: [
      [41.3, 28.7, 2.4],
      [61.9, 21.3, 1.3],
      [64.8, 23.8, 1.3],
      [67.2, 26.3, 1.2],
      [68.9, 27.5, 1.2],
      [60.3, 26.3, 1.2],
      [70.9, 18, 1.3],
      [95.3, 26.2, 1.3],
      [96.7, 23, 1.3],
      [98.3, 21.7, 1.2],
      [58.9, 6.3, 1.2],
    ],
    img: '/taine/parastas.webp',
    alt: 'Colivă, colac și vin pentru parastas',
    titlu: 'Parastase și pomeniri',
    subtitlu: 'Rugăciunea pentru cei adormiți',
    simbol: '✝',
    text: 'Îi pomenim pe cei adormiți la slujba de sâmbătă dimineața și la parastase. Le puteți trimite numele și online, la pomelnic.',
    cand: 'Sâmbătă, ora 9:30 — slujba de pomenire a celor adormiți',
    aduceti: ['Pomelnicul', 'Coliva și lumânările', 'Vinul și prescurile'],
    mesaj: 'Bună ziua, părinte! Aș dori să programez un parastas.',
  },
  {
    id: 'inmormantare',
    flacari: [
      [9.7, 54.2, 1.8],
      [13, 56.7, 1.8],
      [14.1, 45.3, 2],
      [16.3, 51.3, 1.9],
      [19.2, 59.5, 1.8],
      [20.3, 48.3, 2],
      [22.6, 62.5, 1.7],
      [26.7, 48.8, 2.1],
      [28.6, 60.3, 1.8],
      [31.1, 58.3, 1.9],
      [34.4, 54.7, 1.9],
      [37, 56.7, 1.8],
      [38.9, 51.3, 2],
      [40, 56.7, 1.8],
      [47.8, 11.3, 1.5],
    ],
    img: '/taine/inmormantare.webp',
    alt: 'Lumânări aprinse și cruce',
    titlu: 'Slujba înmormântării',
    subtitlu: 'Petrecerea la cele veșnice',
    simbol: '✞',
    text: 'Sunați-l pe părinte cât mai repede, ca să stabiliți împreună ziua și ora. Vă îndrumă și cu toate rânduielile.',
    acte: ['Certificatul de deces'],
    mesaj: 'Bună ziua, părinte! Avem nevoie de o slujbă de înmormântare.',
  },
  {
    id: 'sfestanie',
    flacari: [[12.2, 43, 2.4]],
    img: '/taine/sfestanie.webp',
    alt: 'Sfeștanie: busuioc, aghiasmă și cruce',
    titlu: 'Sfeștanie și binecuvântări',
    subtitlu: 'Casă, mașină, loc de muncă',
    simbol: '❈',
    text: 'Părintele vine să sfințească locuința, mașina sau locul de muncă. Tot la cerere se citesc molitfele de la naștere (ziua a 8-a și a 40-a) și alte rugăciuni.',
    mesaj: 'Bună ziua, părinte! Aș dori o sfeștanie / o binecuvântare.',
  },
];

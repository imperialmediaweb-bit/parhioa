import { readFileSync } from 'fs';
import path from 'path';
import { PDFDocument, rgb, PDFFont, PDFImage, PDFPage, degrees, type RGB } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';

/*
 * Contractul de sponsorizare al parohiei, ca PDF frumos (A4, 2 pagini):
 * chenar auriu dublu cu cruci în colțuri, logoul cu Sfânta Teodora sus,
 * textul EXACT din contractul părintelui, completat automat cu datele firmei.
 * Câmpurile lipsă rămân linie punctată, de completat de mână.
 */

const LOGO_URL = 'https://pub-49f4280024fa4ca2b8a4f6323442efe8.r2.dev/sf_theodora_de_la_sihla_ri9rz2.png';

const BURGUNDY = rgb(0.47, 0.1, 0.08);
const GOLD = rgb(0.72, 0.56, 0.3);
const GOLD_SOFT = rgb(0.86, 0.75, 0.52);
const INK = rgb(0.16, 0.11, 0.09);
const VALUE = rgb(0.4, 0.09, 0.07); // datele completate (burgundy închis)
const PAPER = rgb(0.992, 0.976, 0.94);

const W = 595.28;
const H = 841.89;

export type ContractFirma = {
  denumire: string;
  localitate: string;
  judet?: string;
  strada: string;
  numar: string;
  regCom: string;
  cif: string;
  iban: string;
  banca: string;
  email: string;
  reprezentant: string;
  functie?: string;
};

export type ContractData = {
  /** contract gol, de completat de mână (fără dată și număr tipărite) */
  gol?: boolean;
  nr: string;
  data: Date;
  suma: number;
  firma: ContractFirma;
};

/** Titlu: „BOTOȘANI” → „Botoșani”. */
function titlu(x: string): string {
  return x.toLowerCase().replace(/(^|[\s\-.])(\p{L})/gu, (_m, a, b) => a + b.toUpperCase());
}

/** Adresa firmei scrisă ca la parohie: „str. X, nr. Y, Localitate, județ Z”. */
export function adresaFirma(F: ContractFirma): string {
  const parts: string[] = [];
  // „Șos.”, „Bd.”, „Calea”… au deja tipul străzii — nu mai punem „str.” în față
  const areTip =
    /^(șos|sos|șoseaua|soseaua|bd|b-dul|bulevardul|calea|aleea|al\.|piața|piata|p-ța|splaiul|intr|intrarea|drumul|str)\b/i.test(
      F.strada || '',
    );
  if (F.strada) parts.push(areTip ? F.strada : `str. ${F.strada}`);
  if (F.numar) parts.push(`nr. ${F.numar}`);
  if (F.localitate) parts.push(F.localitate);
  if (F.judet) parts.push(`județ ${/^[A-ZĂÂÎȘȚ\s.\-]+$/.test(F.judet) ? titlu(F.judet) : F.judet}`);
  return parts.join(', ');
}

const fontPath = (f: string) => path.join(process.cwd(), 'assets', 'fonts', f);

export function formatLei(n: number): string {
  return `${new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 2 }).format(n)} lei`;
}
export function formatData(d: Date): string {
  return d.toLocaleDateString('ro-RO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Europe/Bucharest',
  });
}

type Fonts = { reg: PDFFont; bold: PDFFont; ital: PDFFont; cz: PDFFont; czb: PDFFont; corm: PDFFont };
type Run = { t: string; v?: boolean; n?: number }; // v = valoare completată; n = lungimea liniei punctate dacă lipsește

// ── Ornamente ───────────────────────────────────────────────────────────────
/** Cruce ortodoxă cu trei brațe (centrată în x,y). */
function cross(page: PDFPage, x: number, y: number, s: number, color: RGB) {
  const t = Math.max(0.8, s * 0.11);
  page.drawRectangle({ x: x - t / 2, y: y - s / 2, width: t, height: s, color });
  page.drawRectangle({ x: x - s * 0.36, y: y + s * 0.12 - t / 2, width: s * 0.72, height: t, color });
  page.drawRectangle({ x: x - s * 0.2, y: y + s * 0.32 - t / 2, width: s * 0.4, height: t * 0.85, color });
  page.drawLine({
    start: { x: x - s * 0.2, y: y - s * 0.3 },
    end: { x: x + s * 0.2, y: y - s * 0.18 },
    thickness: t * 0.85,
    color,
  });
}

function diamond(page: PDFPage, x: number, y: number, r: number, color: RGB) {
  page.drawSquare({ x: x, y: y - r * 0.7, size: r * 1.4, color, rotate: degrees(45) });
}

/** Romb „cusut” (ca la ie): romb plin + romb mic în mijloc. */
function rhomb(page: PDFPage, x: number, y: number, r: number, color: RGB, inner?: RGB) {
  page.drawSvgPath(`M0 ${-r} L${r} 0 L0 ${r} L${-r} 0 Z`, { x, y, color });
  if (inner)
    page.drawSvgPath(`M0 ${-r * 0.42} L${r * 0.42} 0 L0 ${r * 0.42} L${-r * 0.42} 0 Z`, { x, y, color: inner });
}

/** „Dinții lupului”: triunghiuri mici, motiv vechi românesc de margine. */
function teeth(page: PDFPage, x0: number, x1: number, y: number, h: number, up: boolean, color: RGB) {
  const w = h * 1.2;
  for (let x = x0; x + w <= x1 + 0.1; x += w) {
    page.drawSvgPath(up ? `M0 0 L${w / 2} ${-h} L${w} 0 Z` : `M0 0 L${w / 2} ${h} L${w} 0 Z`, { x, y, color });
  }
}

/** Rozetă (steaua cu opt colțuri) — motiv tradițional pentru colțuri. */
function rosette(page: PDFPage, x: number, y: number, r: number) {
  const star = (R: number, k: number) => {
    let d = '';
    for (let i = 0; i < 16; i++) {
      const rr = i % 2 === 0 ? R : R * k;
      const a = (i * Math.PI) / 8 - Math.PI / 2;
      d += `${i ? 'L' : 'M'}${(Math.cos(a) * rr).toFixed(2)} ${(Math.sin(a) * rr).toFixed(2)} `;
    }
    return d + 'Z';
  };
  page.drawSvgPath(star(r, 0.62), { x, y, color: GOLD });
  page.drawSvgPath(star(r * 0.74, 0.62), { x, y, color: BURGUNDY });
  page.drawCircle({ x, y, size: r * 0.46, color: PAPER });
  cross(page, x, y, r * 0.66, BURGUNDY);
}

/** Brâu cusut orizontal: romburi burgunde și aurii alternând, cu puncte. */
function brau(page: PDFPage, cx: number, y: number, width: number, r = 3.4) {
  const step = r * 2.6;
  const n = Math.floor(width / step);
  const x0 = cx - ((n - 1) * step) / 2;
  page.drawLine({
    start: { x: x0 - step / 2, y: y + r + 2.2 },
    end: { x: x0 + (n - 0.5) * step, y: y + r + 2.2 },
    thickness: 0.6,
    color: GOLD,
  });
  page.drawLine({
    start: { x: x0 - step / 2, y: y - r - 2.2 },
    end: { x: x0 + (n - 0.5) * step, y: y - r - 2.2 },
    thickness: 0.6,
    color: GOLD,
  });
  for (let k = 0; k < n; k++) {
    const x = x0 + k * step;
    if (k % 2 === 0) rhomb(page, x, y, r, BURGUNDY, GOLD_SOFT);
    else rhomb(page, x, y, r * 0.62, GOLD);
  }
}

/**
 * Chenarul paginii, cu motive tradiționale: linie aurie, bandă cu romburi
 * „cusute” și dinții lupului, rozete în colțuri, cruci la mijlocul laturilor.
 */
function frame(page: PDFPage) {
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: PAPER });
  const o = 16; // linia exterioară
  const b0 = 19,
    b1 = 35; // banda cu motive
  const inner = 38,
    inner2 = 42;
  page.drawRectangle({ x: o, y: o, width: W - 2 * o, height: H - 2 * o, borderColor: GOLD, borderWidth: 2 });
  // fundalul benzii (crem mai închis)
  const band = rgb(0.965, 0.93, 0.85);
  page.drawRectangle({ x: b0, y: b0, width: W - 2 * b0, height: b1 - b0, color: band });
  page.drawRectangle({ x: b0, y: H - b1, width: W - 2 * b0, height: b1 - b0, color: band });
  page.drawRectangle({ x: b0, y: b0, width: b1 - b0, height: H - 2 * b0, color: band });
  page.drawRectangle({ x: W - b1, y: b0, width: b1 - b0, height: H - 2 * b0, color: band });
  page.drawRectangle({
    x: inner,
    y: inner,
    width: W - 2 * inner,
    height: H - 2 * inner,
    borderColor: BURGUNDY,
    borderWidth: 0.9,
  });
  page.drawRectangle({
    x: inner2,
    y: inner2,
    width: W - 2 * inner2,
    height: H - 2 * inner2,
    borderColor: GOLD_SOFT,
    borderWidth: 0.5,
  });
  // dinții lupului pe marginea interioară (sus și jos)
  teeth(page, 60, W - 60, inner + 0.5, 3.2, true, GOLD_SOFT);
  teeth(page, 60, W - 60, H - inner - 0.5, 3.2, false, GOLD_SOFT);

  // romburi în bandă
  const mid = (b0 + b1) / 2;
  const step = 15;
  let k = 0;
  for (let x = 58; x < W - 58; x += step, k++) {
    if (k % 2 === 0) {
      rhomb(page, x, mid, 5.2, BURGUNDY, GOLD_SOFT);
      rhomb(page, x, H - mid, 5.2, BURGUNDY, GOLD_SOFT);
    } else {
      rhomb(page, x, mid, 2.6, GOLD);
      rhomb(page, x, H - mid, 2.6, GOLD);
    }
  }
  k = 0;
  for (let y = 58; y < H - 58; y += step, k++) {
    if (k % 2 === 0) {
      rhomb(page, mid, y, 5.2, BURGUNDY, GOLD_SOFT);
      rhomb(page, W - mid, y, 5.2, BURGUNDY, GOLD_SOFT);
    } else {
      rhomb(page, mid, y, 2.6, GOLD);
      rhomb(page, W - mid, y, 2.6, GOLD);
    }
  }

  // colțuri: pătrat cu rozetă
  const cs = 34;
  for (const [cx, cy] of [
    [b0 + 8, b0 + 8],
    [W - b0 - 8, b0 + 8],
    [b0 + 8, H - b0 - 8],
    [W - b0 - 8, H - b0 - 8],
  ]) {
    page.drawRectangle({
      x: cx - cs / 2,
      y: cy - cs / 2,
      width: cs,
      height: cs,
      color: PAPER,
      borderColor: GOLD,
      borderWidth: 1.4,
    });
    page.drawRectangle({
      x: cx - cs / 2 + 3,
      y: cy - cs / 2 + 3,
      width: cs - 6,
      height: cs - 6,
      borderColor: BURGUNDY,
      borderWidth: 0.5,
    });
    rosette(page, cx, cy, 11);
  }
  // cruci la mijlocul laturilor
  for (const [cx, cy] of [
    [W / 2, mid],
    [W / 2, H - mid],
    [mid, H / 2],
    [W - mid, H / 2],
  ]) {
    page.drawCircle({ x: cx, y: cy, size: 11, color: PAPER, borderColor: GOLD, borderWidth: 1.2 });
    cross(page, cx, cy, 12, BURGUNDY);
  }
  // filigran: cruce mare, foarte palidă
  const wm = rgb(0.975, 0.955, 0.91);
  cross(page, W / 2, H / 2 - 20, 260, wm);
}

function divider(page: PDFPage, y: number, width = 180) {
  const x0 = W / 2 - width / 2;
  page.drawLine({ start: { x: x0, y }, end: { x: W / 2 - 12, y }, thickness: 0.7, color: GOLD });
  page.drawLine({ start: { x: W / 2 + 12, y }, end: { x: x0 + width, y }, thickness: 0.7, color: GOLD });
  diamond(page, x0, y, 1.8, GOLD);
  diamond(page, x0 + width, y, 1.8, GOLD);
  cross(page, W / 2, y + 0.5, 12, BURGUNDY);
}

function center(page: PDFPage, text: string, y: number, font: PDFFont, size: number, color: RGB, spacing = 0) {
  const w = font.widthOfTextAtSize(text, size) + spacing * (text.length - 1);
  if (!spacing) return page.drawText(text, { x: (W - w) / 2, y, size, font, color });
  let x = (W - w) / 2;
  for (const ch of text) {
    page.drawText(ch, { x, y, size, font, color });
    x += font.widthOfTextAtSize(ch, size) + spacing;
  }
}

// ── Text cu valori completate, pe rânduri, aliniat stânga-dreapta ───────────

function layoutParagraph(
  page: PDFPage,
  runs: Run[],
  f: Fonts,
  x: number,
  y: number,
  maxW: number,
  size: number,
  lead: number,
  indent = 0,
  drop?: PDFFont, // inițială roșie mare, ca în cărțile de slujbă
): number {
  // inițiala: prima literă a paragrafului, mare și roșie, pe două rânduri
  let capW = 0;
  if (drop && runs.length && runs[0].t) {
    const ch = runs[0].t.trimStart()[0];
    runs = [{ ...runs[0], t: runs[0].t.trimStart().slice(1) }, ...runs.slice(1)];
    const cs = lead * 2.05;
    page.drawText(ch, { x: x + indent, y: y - lead + 1.5, size: cs, font: drop, color: BURGUNDY });
    capW = drop.widthOfTextAtSize(ch, cs) + 3;
  }
  const ind = (li: number) => (li < 2 && capW ? indent + capW : li === 0 ? indent : 0);
  // unde se completează de mână: rânduri mai aerisite, să încapă scrisul cu pixul
  const hasBlank = runs.some((r) => r.v && !r.t.trim());
  const step = hasBlank ? lead * 2.1 : lead;
  // glue = bucată de linie punctată lipită de cea dinainte: punctele curg până la
  // capătul rândului și continuă pe rândul următor, fără goluri.
  type Word = { t: string; v: boolean; w: number; font: PDFFont; glue?: boolean; dot?: boolean };
  const words: Word[] = [];
  for (const r of runs) {
    if (r.v && !r.t.trim()) {
      const n = r.n ?? 30;
      const CH = 3;
      for (let k = 0; k < n; k += CH) {
        const piece = '.'.repeat(Math.min(CH, n - k));
        words.push({
          t: piece,
          v: false,
          w: f.reg.widthOfTextAtSize(piece, size),
          font: f.reg,
          glue: k > 0,
          dot: true,
        });
      }
      continue;
    }
    const text = r.t;
    const font = r.v ? f.bold : f.reg;
    const parts = text.split(/(\s+)/).filter((p) => p.length);
    for (const p of parts) {
      if (/^\s+$/.test(p)) {
        words.push({ t: ' ', v: false, w: 0, font });
      } else {
        words.push({ t: p, v: !!r.v, w: font.widthOfTextAtSize(p, size), font });
      }
    }
  }
  // grupăm în „token-uri” lipite (fără spațiu între ele) ca să nu rupem „nr.12,”
  type Tok = { pieces: Word[]; w: number; glue?: boolean };
  const toks: Tok[] = [];
  let cur: Tok | null = null;
  for (const w of words) {
    if (w.t === ' ') {
      cur = null;
      continue;
    }
    if (!cur || w.glue) {
      cur = { pieces: [], w: 0, glue: w.glue };
      toks.push(cur);
    }
    cur.pieces.push(w);
    cur.w += w.w;
  }
  const space = f.reg.widthOfTextAtSize(' ', size);
  const lines: Tok[][] = [];
  let line: Tok[] = [];
  let lw = ind(0);
  for (const t of toks) {
    const need = line.length ? lw + (t.glue ? 0 : space) + t.w : lw + t.w;
    if (need > maxW && line.length) {
      lines.push(line);
      line = [t];
      lw = ind(lines.length) + t.w;
    } else {
      line.push(t);
      lw = need;
    }
  }
  if (line.length) lines.push(line);

  // spațiu în plus doar deasupra rândurilor cu puncte (loc de scris cu pixul)
  const lineDots = lines.map((ln) => ln.some((t) => t.pieces.some((pc) => pc.dot)));
  lines.forEach((ln, li) => {
    if (li > 0) y -= lineDots[li] ? step : lead;
    const startX = x + ind(li);
    const avail = maxW - ind(li);
    const joins = ln.slice(1).filter((t) => !t.glue).length;
    const natural = ln.reduce((s, t) => s + t.w, 0) + space * joins;
    const last = li === lines.length - 1;
    const extra = joins > 0 ? (avail - natural) / joins : 0;
    // justificăm doar când golurile rămân mici (altfel arată rupt)
    const gap = !last && joins > 0 && extra < space * 2.2 ? space + extra : space;
    let cx = startX;
    for (let ti = 0; ti < ln.length; ti++) {
      const t = ln[ti];
      if (ti > 0 && !t.glue) cx += gap;
      for (const p of t.pieces) {
        page.drawText(p.t, { x: cx, y, size, font: p.font, color: p.v ? VALUE : INK });
        if (p.v) {
          page.drawLine({ start: { x: cx, y: y - 2 }, end: { x: cx + p.w, y: y - 2 }, thickness: 0.4, color: GOLD });
        }
        cx += p.w;
      }
    }
  });
  y -= lead;
  return y;
}

function sectionTitle(page: PDFPage, text: string, f: Fonts, x: number, y: number): number {
  page.drawText(text, { x, y, size: 11, font: f.czb, color: BURGUNDY });
  const w = f.czb.widthOfTextAtSize(text, 11);
  page.drawLine({
    start: { x: x + w + 8, y: y + 3.5 },
    end: { x: W - 64, y: y + 3.5 },
    thickness: 0.5,
    color: GOLD_SOFT,
  });
  return y - 18;
}

function footer(page: PDFPage, f: Fonts, n: number) {
  center(page, `Pagina ${n} din 2`, 50, f.cz, 8.5, GOLD, 0.6);
}

// ── Contractul ──────────────────────────────────────────────────────────────
export async function buildSponsorshipContractPdf(d: ContractData): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(`Contract de sponsorizare nr. ${d.nr} — ${d.firma.denumire || 'firmă'}`);
  doc.setAuthor('Parohia „Sfânta Cuvioasă Teodora de la Sihla” – Botoșani');
  // fonturile bisericești se încorporează întregi (comprimarea lor strică literele)
  const emb = (file: string) => doc.embedFont(readFileSync(fontPath(file)), { subset: false });
  const f: Fonts = {
    reg: await emb('OldStandardTT-Regular.ttf'),
    bold: await emb('OldStandardTT-Bold.ttf'),
    ital: await emb('OldStandardTT-Italic.ttf'),
    cz: await emb('Kurale-Regular.ttf'),
    czb: await emb('Kurale-Regular.ttf'),
    corm: await emb('OldStandardTT-Italic.ttf'),
  };
  let logo: PDFImage | null = null;
  try {
    const res = await fetch(LOGO_URL);
    if (res.ok) logo = await doc.embedPng(new Uint8Array(await res.arrayBuffer()));
  } catch {}

  const F = d.firma;
  const suma = d.suma > 0 ? formatLei(d.suma) : '';
  const dataStr = d.gol ? '' : formatData(d.data);
  const X = 66;
  const MAXW = W - 2 * X;
  const SZ = 11.2;
  const LEAD = 15.8;

  // ── Pagina 1 ──
  const p1 = doc.addPage([W, H]);
  frame(p1);
  let y = H - 58;
  if (logo) {
    const lw = 78;
    const lh = (logo.height / logo.width) * lw;
    const cy = y - lh / 2;
    p1.drawCircle({ x: W / 2, y: cy, size: lw / 2 + 9, color: PAPER, borderColor: GOLD, borderWidth: 1.6 });
    p1.drawCircle({ x: W / 2, y: cy, size: lw / 2 + 5, borderColor: BURGUNDY, borderWidth: 0.5 });
    p1.drawImage(logo, { x: W / 2 - lw / 2, y: cy - lh / 2, width: lw, height: lh });
    y = cy - lh / 2 - 26;
  }
  center(p1, 'PAROHIA „SFÂNTA CUVIOASĂ TEODORA DE LA SIHLA” – BOTOȘANI', y, f.cz, 9, BURGUNDY, 0.8);
  y -= 22;
  divider(p1, y, 200);
  y -= 34;
  center(p1, 'CONTRACT DE SPONSORIZARE', y, f.czb, 21, BURGUNDY, 1.2);
  y -= 22;
  center(
    p1,
    d.gol ? 'Nr. ............ din ............................' : `Nr. ${d.nr} din ${dataStr}`,
    y,
    f.corm,
    14,
    INK,
  );
  y -= 22;
  brau(p1, W / 2, y, 250);
  y -= 26;

  y = sectionTitle(p1, 'I. PĂRȚILE CONTRACTANTE:', f, X, y);
  y = layoutParagraph(p1, [{ t: 'Între:' }], f, X, y, MAXW, SZ, LEAD, 14);
  y -= 2;
  y = layoutParagraph(
    p1,
    [
      {
        t: '1. PAROHIA „SFÂNTA CUVIOASĂ TEODORA DE LA SIHLA”- BOTOȘANI, situată în str. Pacea, nr. 45B, mun. Botoșani, județ Botoșani, cod de înregistrare fiscală (C.I.F.): 48801453, având contul bancar: RO13CECEB00030RON2913441, deschis la CEC Bank, e-mail: parohiasfantateodora@gmail.com, reprezentată legal prin pr. Ailenei Cătălin (paroh), numită în continuare ',
      },
      { t: 'BENEFICIAR,' },
    ],
    f,
    X + 10,
    y,
    MAXW - 10,
    SZ,
    LEAD,
  );
  y -= 2;
  y = layoutParagraph(p1, [{ t: 'și' }], f, X, y, MAXW, SZ, LEAD, 14);
  y -= 2;
  y = layoutParagraph(
    p1,
    [
      { t: '2. ' },
      { t: F.denumire, v: true, n: 70 },
      // același șablon ca la parohie: „situată în [adresa], cod de înregistrare fiscală…”
      { t: ', situată în ' },
      { t: adresaFirma(F), v: true, n: 95 },
      { t: ', cod de înregistrare fiscală (C.I.F.): ' },
      { t: F.cif, v: true, n: 34 },
      { t: ', înregistrată la Registrul Comerțului cu nr. ' },
      { t: F.regCom, v: true, n: 40 },
      { t: ', având contul bancar: ' },
      { t: F.iban, v: true, n: 70 },
      { t: ', deschis la ' },
      { t: F.banca, v: true, n: 40 },
      { t: ', e-mail: ' },
      { t: F.email, v: true, n: 50 },
      { t: ', reprezentată legal prin ' },
      { t: F.reprezentant + (F.reprezentant && F.functie ? ` (${F.functie})` : ''), v: true, n: 60 },
      { t: ', numită în continuare SPONSOR.' },
    ],
    f,
    X + 10,
    y,
    MAXW - 10,
    SZ,
    LEAD,
  );
  y -= 14;

  y = sectionTitle(p1, 'II. OBIECTUL CONTRACTULUI:', f, X, y);
  y = layoutParagraph(
    p1,
    [
      {
        t: 'Prezentul contract are drept obiect sponsorizarea Parohiei „Sfânta Cuvioasă Teodora de la Sihla” – Botoșani cu suma de ',
      },
      { t: suma, v: true, n: 40 },
      {
        t: ' în vederea susținerii activității religioase, sociale, filantropice și în special pentru achiziționarea materialelor de construcție necesare la construirea bisericii parohiale.',
      },
    ],
    f,
    X,
    y,
    MAXW,
    SZ,
    LEAD,
    0,
    f.cz,
  );
  y -= 14;

  const sectionIII = (pg: PDFPage, yy: number) => {
    yy = sectionTitle(pg, 'III. DURATA CONTRACTULUI:', f, X, yy);
    yy = layoutParagraph(
      pg,
      [{ t: 'Prezentul contract se încheie pe o durată de 30 de zile, începând cu data semnării celor în drept.' }],
      f,
      X,
      yy,
      MAXW,
      SZ,
      LEAD,
      0,
      f.cz,
    );
    return yy - 14;
  };
  const iiiOnP1 = y > 128;
  if (iiiOnP1) y = sectionIII(p1, y);

  const sectionIV = (pg: PDFPage, yy: number) => {
    yy = sectionTitle(pg, 'IV. OBLIGAȚIILE PĂRȚILOR:', f, X, yy);
    return layoutParagraph(
      pg,
      [
        { t: 'a. SPONSORUL se obligă să contribuie cu mijloace financiare în sumă de ' },
        { t: suma, v: true, n: 22 },
        { t: '.' },
      ],
      f,
      X + 10,
      yy,
      MAXW - 10,
      SZ,
      LEAD,
    );
  };
  // dacă nu mai e loc pe pagina 1 (contract de completat de mână), capitolul IV trece pe pagina 2
  const ivOnP1 = iiiOnP1 && y > 150;
  if (ivOnP1) y = sectionIV(p1, y);
  footer(p1, f, 1);

  // ── Pagina 2 ──
  const p2 = doc.addPage([W, H]);
  frame(p2);
  y = H - 78;
  center(p2, 'CONTRACT DE SPONSORIZARE', y, f.cz, 9, BURGUNDY, 1);
  y -= 16;
  divider(p2, y, 140);
  y -= 18;
  brau(p2, W / 2, y, 170, 2.8);
  y -= 24;
  if (!iiiOnP1) y = sectionIII(p2, y);
  if (!ivOnP1) {
    y = sectionIV(p2, y);
    y -= 6;
  }
  const items: Run[][] = [
    [
      {
        t: 'b. BENEFICIARUL va prezenta SPONSORULUI un raport de activitate și/sau documente justificative referitoare la obiectul contractului, în termen de 30 de zile de la utilizarea sumei ce face obiectul sponsorizării.',
      },
    ],
    [
      {
        t: 'c. BENEFICIARUL se obligă să facă public sponsorizarea, prin orice formă legală, enoriașilor și locuitorilor municipiului Botoșani, precum și prin alte mijloace oficiale de promovare ale parohiei (rețele de socializare).',
      },
    ],
    [
      {
        t: 'd. BENEFICIARUL se angajează să folosească sprijinul financiar obținut în activitățile religioase, sociale, filantropice și în special pentru achiziționarea materialelor de construcție necesare la construirea bisericii parohiale.',
      },
    ],
    [{ t: 'e. Contractul de față întră în vigoare din momentul semnării celor în drept.' }],
    [
      {
        t: 'f. Sponsorizarea se face în temeiul Legii nr. 32/1994 și a Instrucțiunilor pentru aplicare aprobate de Ministerul Finanțelor prin ordinal nr. 994/1994, precum şi cu prevederile Legii nr. 571/2003 cu modificările și completările la zi (Codul Fiscal în vigoare).',
      },
    ],
    [
      {
        t: 'g. Ambele părți contractante (SPONSOR și BENEFICIAR) sunt obligate să consemneze în evidențele lor contabile suma de bani ce formează obiectul prezentului contract.',
      },
    ],
  ];
  for (const it of items) {
    y = layoutParagraph(p2, it, f, X + 10, y, MAXW - 10, SZ, LEAD);
    y -= 6;
  }
  y -= 14;
  y = layoutParagraph(
    p2,
    [
      { t: 'Prezentul contract de sponsorizare a fost încheiat astăzi, ' },
      { t: dataStr, v: true, n: 34 },
      { t: ', în două exemplare, câte unul pentru fiecare parte.' },
    ],
    f,
    X,
    y,
    MAXW,
    SZ,
    LEAD,
    0,
    f.cz,
  );
  y -= d.gol ? 10 : 22;
  brau(p2, W / 2, y, 300, 3);
  y -= d.gol ? 22 : 30;

  // semnături
  const colW = (MAXW - 30) / 2;
  const cols = [X, X + colW + 30];
  const heads = ['SPONSOR,', 'BENEFICIAR,'];
  const names = [
    [F.denumire || '.'.repeat(44), F.reprezentant ? `prin ${F.reprezentant}` : `prin ${'.'.repeat(36)}`],
    ['PAROHIA „SFÂNTA CUVIOASĂ TEODORA DE LA SIHLA”- BOTOȘANI', 'PR. AILENEI CĂTĂLIN'],
  ];
  const boxTops: number[] = [];
  cols.forEach((cx, i) => {
    const mid = cx + colW / 2;
    const tw = f.czb.widthOfTextAtSize(heads[i], 11);
    p2.drawText(heads[i], { x: mid - tw / 2, y, size: 11, font: f.czb, color: BURGUNDY });
    let yy = y - 18;
    for (const ln of names[i]) {
      if (!ln) continue;
      const fnt = i === 0 && ln === F.denumire ? f.bold : i === 0 ? f.reg : f.cz;
      const size = i === 1 ? 8.6 : 9.6;
      // rupem pe două rânduri dacă e prea lung
      const wordsArr = ln.split(' ');
      let cur = '';
      const rows: string[] = [];
      for (const w of wordsArr) {
        const tryS = cur ? `${cur} ${w}` : w;
        if (fnt.widthOfTextAtSize(tryS, size) > colW - 6 && cur) {
          rows.push(cur);
          cur = w;
        } else cur = tryS;
      }
      if (cur) rows.push(cur);
      for (const r of rows) {
        const rw = fnt.widthOfTextAtSize(r, size);
        p2.drawText(r, { x: mid - rw / 2, y: yy, size, font: fnt, color: i === 0 && ln === F.denumire ? VALUE : INK });
        yy -= d.gol && i === 0 ? 22 : 13;
      }
    }
    boxTops.push(yy);
  });
  // casetele pentru semnătură și ștampilă, aliniate
  const top = Math.min(...boxTops) - 8;
  cols.forEach((cx) => {
    const mid = cx + colW / 2;
    // caseta se micșorează dacă pagina e plină (contract de completat de mână)
    const bx = cx + 8,
      bw = colW - 16,
      bh = Math.max(60, Math.min(96, top - 74)),
      by = top - bh;
    p2.drawRectangle({
      x: bx,
      y: by,
      width: bw,
      height: bh,
      borderColor: GOLD,
      borderWidth: 0.8,
      borderDashArray: [3, 3],
    });
    const lab = 'semnătura și ștampila';
    const lw2 = f.corm.widthOfTextAtSize(lab, 11);
    p2.drawText(lab, { x: mid - lw2 / 2, y: by + 8, size: 11, font: f.corm, color: GOLD });
  });

  footer(p2, f, 2);
  return doc.save();
}

/** Doar chenarul (fără text) — folosit ca fundal pentru varianta Word. */
export async function buildFrameOnlyPdf(): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([W, H]);
  frame(page);
  return doc.save();
}

import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  ImageRun,
  Packer,
  PageNumber,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
  ShadingType,
  Header,
  HorizontalPositionRelativeFrom,
  VerticalPositionRelativeFrom,
  TextWrappingType,
  HeightRule,
} from 'docx';
import { readFileSync } from 'fs';
import path from 'path';
import { formatData, formatLei, adresaFirma, type ContractData } from './contract-sponsorizare-pdf';

/*
 * Același contract de sponsorizare, ca document Word (.docx), de completat
 * sau modificat de mână dacă e nevoie. Text identic cu PDF-ul, fonturile
 * bisericești încorporate, chenar auriu dublu pe pagină, brâu cu romburi.
 */

const LOGO_URL = 'https://pub-49f4280024fa4ca2b8a4f6323442efe8.r2.dev/sf_theodora_de_la_sihla_ri9rz2.png';
const BURG = '661712';
const GOLD = 'B8914F';
const INK = '2A1C17';
// Georgia există pe orice Windows/Mac — Word-ul arată la fel peste tot.
const BODY = 'Georgia';
const HEAD = 'Georgia';

const t = (
  text: string,
  o: Partial<{ bold: boolean; italics: boolean; color: string; size: number; font: string }> = {},
) =>
  new TextRun({
    text,
    font: o.font || BODY,
    size: o.size ?? 22,
    bold: o.bold,
    italics: o.italics,
    color: o.color || INK,
  });

/** Valoare completată: îngroșată, burgundy, subliniată; lipsă → linie punctată. */
/**
 * Valoare completată: îngroșată, burgundy, subliniată.
 * Lipsă → loc marcat „[denumirea firmei]”, de completat de la tastatură
 * (click și scrii peste). Fără etichetă → linie punctată.
 */
const v = (text: string, n = 30, label?: string) =>
  text.trim()
    ? new TextRun({ text: text.trim(), font: BODY, size: 22, bold: true, color: BURG, underline: { color: GOLD } })
    : label
      ? new TextRun({
          text: `[${label}]`,
          font: BODY,
          size: 22,
          color: '8A6A3A',
          shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'F6EBCF' },
        })
      : new TextRun({ text: '.'.repeat(n), font: BODY, size: 22, color: INK });

const para = (
  children: TextRun[],
  o: {
    indent?: number;
    first?: number;
    after?: number;
    line?: number;
    align?: (typeof AlignmentType)[keyof typeof AlignmentType];
  } = {},
) =>
  new Paragraph({
    children,
    alignment: o.align ?? ((o.line ?? 276) > 300 ? AlignmentType.LEFT : AlignmentType.JUSTIFIED),
    spacing: { after: o.after ?? 80, line: o.line ?? 276 },
    indent: { left: o.indent ?? 0, firstLine: o.first ?? 0 },
  });

/** Paragraf cu inițială mare, roșie (ca în cărțile de slujbă). */
const dropPara = (first: string, rest: TextRun[], line = 276) =>
  new Paragraph({
    // contractul gol: aliniat la stânga, ca punctele să nu se întindă
    alignment: line > 300 ? AlignmentType.LEFT : AlignmentType.JUSTIFIED,
    spacing: { after: 100, line },
    children: [new TextRun({ text: first, font: HEAD, size: 50, color: BURG, bold: true }), ...rest],
  });

const sectionTitle = (text: string) =>
  new Paragraph({
    spacing: { before: 140, after: 80 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: 'E3CFA4', space: 2 } },
    children: [new TextRun({ text, font: HEAD, size: 23, color: BURG, bold: true, characterSpacing: 20 })],
  });

/** Brâul cu romburi, din caractere (burgundy și auriu alternând). */
const brau = (n = 15) => {
  const runs: TextRun[] = [];
  for (let i = 0; i < n; i++) {
    runs.push(
      new TextRun({
        text: i % 2 === 0 ? '◆' : '◇',
        color: i % 2 === 0 ? BURG : GOLD,
        size: 18,
        font: 'Segoe UI Symbol',
      }),
    );
    if (i < n - 1) runs.push(new TextRun({ text: ' ', size: 18 }));
  }
  return new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 160 }, children: runs });
};

const center = (children: TextRun[], after = 60) =>
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after }, children });

export async function buildSponsorshipContractDocx(d: ContractData): Promise<Buffer> {
  const F = d.firma;
  const suma = d.suma > 0 ? formatLei(d.suma) : '';
  const dataStr = d.gol ? '' : formatData(d.data);
  // rânduri aerisite unde se completează de mână
  // Word-ul se completează de la tastatură: rânduri normale
  const L = 276;

  let logo: Buffer | null = null;
  try {
    const res = await fetch(LOGO_URL);
    if (res.ok) logo = Buffer.from(await res.arrayBuffer());
  } catch {}

  const header: Paragraph[] = [];
  if (logo) {
    header.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 80 },
        children: [new ImageRun({ type: 'png', data: logo, transformation: { width: 76, height: 76 } })],
      }),
    );
  }
  header.push(
    center([t('PAROHIA „SFÂNTA CUVIOASĂ TEODORA DE LA SIHLA” – BOTOȘANI', { font: HEAD, size: 18, color: BURG })], 40),
    center([new TextRun({ text: '———  ◆  ———', color: GOLD, size: 18, font: 'Segoe UI Symbol' })], 40),
    center(
      [new TextRun({ text: 'CONTRACT DE SPONSORIZARE', font: HEAD, size: 38, color: BURG, characterSpacing: 60 })],
      20,
    ),
    center(
      d.gol
        ? [
            t('Nr. ', { italics: true, size: 26 }),
            v('', 0, 'nr.'),
            t(' din ', { italics: true, size: 26 }),
            v('', 0, 'data'),
          ]
        : [t(`Nr. ${d.nr} din ${dataStr}`, { italics: true, size: 26 })],
      0,
    ),
    brau(19),
  );

  const signTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            children: [
              center([t('SPONSOR,', { font: HEAD, size: 24, color: BURG })]),
              center([v(F.denumire, 44, 'denumirea firmei')], 60),
              center(
                F.reprezentant
                  ? [t(`prin ${F.reprezentant}`, { size: 21 })]
                  : [t('prin ', { size: 21 }), v('', 0, 'reprezentant')],
                200,
              ),
            ],
          }),
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            children: [
              center([t('BENEFICIAR,', { font: HEAD, size: 24, color: BURG })]),
              center([t('PAROHIA „SFÂNTA CUVIOASĂ TEODORA DE LA SIHLA”- BOTOȘANI', { size: 19 })]),
              center([t('PR. AILENEI CĂTĂLIN', { size: 20 })], 200),
            ],
          }),
        ],
      }),
      new TableRow({
        cantSplit: true,
        height: { value: 1450, rule: HeightRule.ATLEAST },
        children: [0, 1].map(
          () =>
            new TableCell({
              margins: { top: 100, bottom: 100, left: 200, right: 200 },
              borders: {
                top: { style: BorderStyle.DASHED, size: 6, color: GOLD },
                bottom: { style: BorderStyle.DASHED, size: 6, color: GOLD },
                left: { style: BorderStyle.DASHED, size: 6, color: GOLD },
                right: { style: BorderStyle.DASHED, size: 6, color: GOLD },
              },
              children: [
                new Paragraph({ spacing: { before: 950 } }),
                center([t('semnătura și ștampila', { italics: true, color: GOLD, size: 20 })]),
              ],
            }),
        ),
      }),
    ],
  });

  const body: (Paragraph | Table)[] = [
    sectionTitle('I. PĂRȚILE CONTRACTANTE:'),
    para([t('Între:')], { indent: 280 }),
    para(
      [
        t(
          '1. PAROHIA „SFÂNTA CUVIOASĂ TEODORA DE LA SIHLA”- BOTOȘANI, situată în str. Pacea, nr. 45B, mun. Botoșani, județ Botoșani, cod de înregistrare fiscală (C.I.F.): 48801453, având contul bancar: RO13CECEB00030RON2913441, deschis la CEC Bank, e-mail: parohiasfantateodora@gmail.com, reprezentată legal prin pr. Ailenei Cătălin (paroh), numită în continuare BENEFICIAR,',
        ),
      ],
      { indent: 200 },
    ),
    para([t('și')], { indent: 280 }),
    para(
      [
        t('2. '),
        v(F.denumire, 70, 'denumirea firmei'),
        t(', situată în '),
        v(adresaFirma(F), 95, 'adresa sediului social'),
        t(', cod de înregistrare fiscală (C.I.F.): '),
        v(F.cif, 34, 'C.I.F.'),
        t(', înregistrată la Registrul Comerțului cu nr. '),
        v(F.regCom, 40, 'nr. Registrul Comerțului'),
        t(', având contul bancar: '),
        v(F.iban, 70, 'IBAN'),
        t(', deschis la '),
        v(F.banca, 40, 'banca'),
        t(', e-mail: '),
        v(F.email, 50, 'e-mail'),
        t(', reprezentată legal prin '),
        v(F.reprezentant + (F.reprezentant && F.functie ? ` (${F.functie})` : ''), 60, 'nume și prenume, funcția'),
        t(', numită în continuare SPONSOR.'),
      ],
      { indent: 200, line: L },
    ),
    sectionTitle('II. OBIECTUL CONTRACTULUI:'),
    dropPara(
      'P',
      [
        t(
          'rezentul contract are drept obiect sponsorizarea Parohiei „Sfânta Cuvioasă Teodora de la Sihla” – Botoșani cu suma de ',
        ),
        v(suma, 40, 'suma în lei'),
        t(
          ' în vederea susținerii activității religioase, sociale, filantropice și în special pentru achiziționarea materialelor de construcție necesare la construirea bisericii parohiale.',
        ),
      ],
      L,
    ),
    sectionTitle('III. DURATA CONTRACTULUI:'),
    dropPara('P', [
      t('rezentul contract se încheie pe o durată de 30 de zile, începând cu data semnării celor în drept.'),
    ]),
    sectionTitle('IV. OBLIGAȚIILE PĂRȚILOR:'),
    para(
      [
        t('a. SPONSORUL se obligă să contribuie cu mijloace financiare în sumă de '),
        v(suma, 22, 'suma în lei'),
        t('.'),
      ],
      { indent: 200, line: L },
    ),
    para(
      [
        t(
          'b. BENEFICIARUL va prezenta SPONSORULUI un raport de activitate și/sau documente justificative referitoare la obiectul contractului, în termen de 30 de zile de la utilizarea sumei ce face obiectul sponsorizării.',
        ),
      ],
      { indent: 200 },
    ),
    para(
      [
        t(
          'c. BENEFICIARUL se obligă să facă public sponsorizarea, prin orice formă legală, enoriașilor și locuitorilor municipiului Botoșani, precum și prin alte mijloace oficiale de promovare ale parohiei (rețele de socializare).',
        ),
      ],
      { indent: 200 },
    ),
    para(
      [
        t(
          'd. BENEFICIARUL se angajează să folosească sprijinul financiar obținut în activitățile religioase, sociale, filantropice și în special pentru achiziționarea materialelor de construcție necesare la construirea bisericii parohiale.',
        ),
      ],
      { indent: 200 },
    ),
    para([t('e. Contractul de față întră în vigoare din momentul semnării celor în drept.')], { indent: 200 }),
    para(
      [
        t(
          'f. Sponsorizarea se face în temeiul Legii nr. 32/1994 și a Instrucțiunilor pentru aplicare aprobate de Ministerul Finanțelor prin ordinal nr. 994/1994, precum şi cu prevederile Legii nr. 571/2003 cu modificările și completările la zi (Codul Fiscal în vigoare).',
        ),
      ],
      { indent: 200 },
    ),
    para(
      [
        t(
          'g. Ambele părți contractante (SPONSOR și BENEFICIAR) sunt obligate să consemneze în evidențele lor contabile suma de bani ce formează obiectul prezentului contract.',
        ),
      ],
      { indent: 200 },
    ),
    dropPara(
      'P',
      [
        t('rezentul contract de sponsorizare a fost încheiat astăzi, '),
        v(dataStr, 34, 'data'),
        t(', în două exemplare, câte unul pentru fiecare parte.'),
      ],
      L,
    ),
    brau(25),
    signTable,
  ];

  // chenarul din PDF (brâu cu romburi, rozete, cruci) ca fundal pe fiecare pagină
  const chenar = readFileSync(path.join(process.cwd(), 'assets', 'contract', 'chenar-a4.png'));
  const fundal = new Header({
    children: [
      new Paragraph({
        children: [
          new ImageRun({
            type: 'png',
            data: chenar,
            transformation: { width: 794, height: 1123 },
            floating: {
              horizontalPosition: { relative: HorizontalPositionRelativeFrom.PAGE, offset: 0 },
              verticalPosition: { relative: VerticalPositionRelativeFrom.PAGE, offset: 0 },
              behindDocument: true,
              allowOverlap: true,
              wrap: { type: TextWrappingType.NONE },
            },
          }),
        ],
      }),
    ],
  });
  const doc = new Document({
    creator: 'Parohia „Sfânta Cuvioasă Teodora de la Sihla” – Botoșani',
    title: `Contract de sponsorizare nr. ${d.nr}`,
    styles: { default: { document: { run: { font: BODY, size: 22, color: INK } } } },
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            // textul stă în interiorul chenarului
            margin: { top: 1250, bottom: 1450, left: 1380, right: 1380, header: 0, footer: 950 },
          },
        },
        headers: { default: fundal },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                  new TextRun({
                    children: ['Pagina ', PageNumber.CURRENT, ' din ', PageNumber.TOTAL_PAGES],
                    font: HEAD,
                    size: 17,
                    color: GOLD,
                  }),
                ],
              }),
            ],
          }),
        },
        children: [...header, ...body],
      },
    ],
  });
  return Packer.toBuffer(doc);
}

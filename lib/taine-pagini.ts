import type { Flacara } from '@/components/taine/flacari';

/** Conținutul paginii proprii a unei slujbe (texte duhovnicești + pașii slujbei). */
export type PaginaTaina = {
  seoTitle: string;
  seoDescription: string;
  /** titlul mare de sus */
  titlu: string;
  /** rândul de sub titlu */
  intro: string;
  /** „Ce este…” */
  ceEste: { titlu: string; paragrafe: string[] };
  citat: { text: string; sursa: string };
  /** pașii slujbei, în ordine */
  pasi: { titlu: string; text: string }[];
  /** a doua secțiune cu poză (ex. nașii) */
  alDoilea: { eyebrow: string; titlu: string; paragrafe: string[]; img: string; alt: string; ratio?: number; flacari?: Flacara[] };
  /** poza lată dintre secțiuni */
  pozaLata?: { img: string; alt: string };
  gand: { titlu: string; text: string };
  intrebari: { q: string; a: string }[];
};

export const PAGINI_TAINE: Record<string, PaginaTaina> = {
  botez: {
    seoTitle: 'Sfântul Botez în Botoșani · Ce înseamnă, cum decurge și ce trebuie',
    seoDescription:
      'Botezul la Parohia „Sfânta Cuvioasă Teodora de la Sihla” din Botoșani: ce înseamnă Taina Sfântului Botez, cum decurge slujba, rolul nașilor, ce acte trebuie și cum faceți programarea.',
    titlu: 'Începutul vieții în Hristos',
    intro:
      'Un copil care vine pe lume este un dar. Prin Botez, părinții îl așază în brațele lui Hristos și ale Bisericii, iar pruncul primește un nume, un înger păzitor și o familie mai mare decât cea de acasă.',
    ceEste: {
      titlu: 'Ce este Sfântul Botez',
      paragrafe: [
        'Botezul este cea dintâi dintre Sfintele Taine și ușa prin care intrăm în Biserică. Prin întreita afundare în apă, în numele Tatălui și al Fiului și al Sfântului Duh, omul se naște din nou, duhovnicește: i se iartă păcatul strămoșesc și devine mădular al Trupului lui Hristos.',
        'De aceea Botezul nu este doar o sărbătoare de familie, ci începutul unui drum. Tot ce urmează în viața creștinului — rugăciunea, Spovedania, Sfânta Împărtășanie — crește din această zi.',
      ],
    },
    citat: {
      text: 'De nu se va naște cineva din apă și din Duh, nu va putea să intre în împărăția lui Dumnezeu.',
      sursa: 'Ioan 3, 5',
    },
    pasi: [
      {
        titlu: 'Lepădările și unirea cu Hristos',
        text: 'La intrarea în biserică, nașii se leapădă de cel rău în numele pruncului și mărturisesc credința, rostind Crezul.',
      },
      {
        titlu: 'Sfințirea apei',
        text: 'Preotul binecuvântează apa din cristelniță și îl unge pe prunc cu untdelemnul bucuriei.',
      },
      {
        titlu: 'Întreita afundare',
        text: 'Pruncul este afundat de trei ori în apă: „Se botează robul lui Dumnezeu, în numele Tatălui și al Fiului și al Sfântului Duh.”',
      },
      {
        titlu: 'Mirungerea',
        text: 'Îndată după Botez, pruncul este uns cu Sfântul și Marele Mir: „Pecetea darului Duhului Sfânt.”',
      },
      {
        titlu: 'Haina luminii',
        text: 'Este îmbrăcat în haină albă, iar nașii primesc lumânarea aprinsă. Împreună înconjoară cristelnița, cântând: „Câți în Hristos v-ați botezat, în Hristos v-ați și îmbrăcat.”',
      },
      {
        titlu: 'Sfânta Împărtășanie',
        text: 'Noul botezat se împărtășește cu Trupul și Sângele Domnului — la sfârșitul slujbei sau la prima Sfântă Liturghie.',
      },
    ],
    alDoilea: {
      eyebrow: 'Părinți duhovnicești',
      titlu: 'Nașii',
      paragrafe: [
        'Nașii nu sunt doar oaspeții de cinste ai zilei. Ei răspund înaintea lui Dumnezeu pentru creșterea în credință a finului: îl poartă în rugăciune, îl aduc la biserică și îi rămân alături toată viața.',
        'De aceea nașii trebuie să fie creștini ortodocși, oameni la care copilul să poată privi cu drag și de la care să aibă ce învăța.',
      ],
      img: '/taine/botez-nasi.jpg',
      alt: 'Nașii cu pruncul botezat și lumânarea aprinsă, în fața catapetesmei',
      ratio: 0.6667,
      flacari: [[25, 22.3, 2.6], [81.8, 51.3, 1.8], [85.5, 51.3, 1.8], [89.5, 51.3, 1.8], [65.8, 6.7, 1.6]],
    },
    pozaLata: { img: '/taine/botez-mir.jpg', alt: 'Mirungerea: preotul îl unge pe prunc cu Sfântul Mir' },
    gand: {
      titlu: 'Un gând pentru părinți',
      text: 'Nu trebuie să fiți desăvârșiți ca să vă botezați copilul. E de ajuns să veniți cu inima deschisă. Restul îl lucrează Dumnezeu, în timp, împreună cu dumneavoastră.',
    },
    intrebari: [
      {
        q: 'Când se poate face Botezul?',
        a: 'În orice zi a anului, cu programare prealabilă, de comun acord cu preotul paroh.',
      },
      {
        q: 'Cât durează slujba?',
        a: 'De obicei, mai puțin de o oră.',
      },
      {
        q: 'Cine poate fi naș?',
        a: 'Un creștin ortodox care să-i poată fi copilului sprijin în credință. Pentru orice situație aparte, vorbiți cu părintele.',
      },
      {
        q: 'Ce nume primește copilul?',
        a: 'Numele ales de părinți. E frumos ca pruncul să poarte și numele unui sfânt, care să-i fie ocrotitor.',
      },
    ],
  },
};

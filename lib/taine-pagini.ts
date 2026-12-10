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
  /** titlul secțiunii cu pași (implicit „Cum decurge slujba”) */
  pasiTitlu?: string;
  pasiEyebrow?: string;
  /** pașii slujbei, în ordine */
  pasi: { titlu: string; text: string }[];
  /** a doua secțiune cu poză (ex. nașii) */
  alDoilea: {
    eyebrow: string;
    titlu: string;
    paragrafe: string[];
    img: string;
    alt: string;
    ratio?: number;
    flacari?: Flacara[];
  };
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
      img: '/taine/botez-nasi.webp',
      alt: 'Nașii cu pruncul botezat și lumânarea aprinsă, în fața catapetesmei',
      ratio: 0.6667,
      flacari: [
        [25, 22.3, 2.6],
        [81.8, 51.3, 1.8],
        [85.5, 51.3, 1.8],
        [89.5, 51.3, 1.8],
        [65.8, 6.7, 1.6],
      ],
    },
    pozaLata: { img: '/taine/botez-mir.webp', alt: 'Mirungerea: preotul îl unge pe prunc cu Sfântul Mir' },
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
  cununie: {
    seoTitle: 'Taina Cununiei în Botoșani · Cununia religioasă: înțeles, slujbă, acte',
    seoDescription:
      'Cununia religioasă la Parohia „Sfânta Cuvioasă Teodora de la Sihla” din Botoșani: ce înseamnă Taina Cununiei, cum decurge slujba, rolul nașilor, ce acte trebuie și cum faceți programarea.',
    titlu: 'Doi oameni, o singură viață',
    intro:
      'Cununia nu este doar o zi frumoasă, cu flori și fotografii. Este clipa în care Dumnezeu Însuși unește doi oameni și le binecuvântează drumul împreună.',
    ceEste: {
      titlu: 'Ce este Taina Cununiei',
      paragrafe: [
        'În Taina Cununiei, un bărbat și o femeie care se iubesc primesc, prin rugăciunea Bisericii, harul Duhului Sfânt pentru viața lor împreună. Dragostea lor este binecuvântată și întărită, ca să poată ține o viață întreagă.',
        'Cununiile așezate pe cap sunt semn de cinste și de jertfă. Mirii sunt încununați ca împărați ai casei lor, dar și ca mucenici, pentru că o căsnicie se ține cu răbdare și cu dăruire de sine.',
      ],
    },
    citat: { text: 'Ce a împreunat Dumnezeu, omul să nu despartă.', sursa: 'Matei 19, 6' },
    pasi: [
      {
        titlu: 'Logodna',
        text: 'Preotul binecuvântează verighetele și le așază în degetele mirilor, ca semn al făgăduinței pe care și-o fac.',
      },
      {
        titlu: 'Lumânările aprinse',
        text: 'Nașii țin lumânările aprinse alături de miri: lumina lui Hristos, care le va călăuzi casa.',
      },
      {
        titlu: 'Punerea cununiilor',
        text: '„Se cunună robul lui Dumnezeu cu roaba lui Dumnezeu, în numele Tatălui și al Fiului și al Sfântului Duh.”',
      },
      {
        titlu: 'Apostolul și Evanghelia',
        text: 'Se citește despre nunta din Cana Galileii, unde Hristos a binecuvântat bucuria mirilor.',
      },
      {
        titlu: 'Paharul de obște',
        text: 'Mirii gustă din același pahar: de acum împart toate, și bucuriile, și greutățile.',
      },
      {
        titlu: '„Isaie, dănțuiește”',
        text: 'Mirii și nașii înconjoară de trei ori masa împreună cu preotul: bucuria celor care pornesc împreună la drum.',
      },
    ],
    pozaLata: { img: '/taine/cununie-pahar.webp', alt: 'Paharul de obște, din care gustă mirii' },
    alDoilea: {
      eyebrow: 'Sprijin pe viață',
      titlu: 'Nașii de cununie',
      paragrafe: [
        'Nașii sunt părinții duhovnicești ai noii familii. Se aleg dintre creștinii ortodocși cununați religios, oameni cu o căsnicie la care mirii pot privi ca la un exemplu.',
        'Rolul lor nu se încheie odată cu nunta: rămân aproape de fini, la bine și la greu.',
      ],
      img: '/taine/cununie-nasi.webp',
      alt: 'Nașii, cu lumânările aprinse, în spatele mirilor',
      ratio: 0.6667,
    },
    gand: {
      titlu: 'Un gând pentru miri',
      text: 'O căsnicie nu se clădește într-o zi, ci în fiecare zi. Veniți la cununie cu emoție, dar mai ales cu hotărârea de a vă ierta și de a vă ruga unul pentru altul.',
    },
    intrebari: [
      {
        q: 'Când nu se fac cununii?',
        a: 'În posturi și în anumite zile de sărbătoare nu se săvârșesc cununii. Întrebați-l din timp pe părinte ce zile sunt libere.',
      },
      {
        q: 'Trebuie să ne spovedim înainte?',
        a: 'Da. Mirii se pregătesc pentru cununie prin spovedanie și împărtășanie.',
      },
      {
        q: 'Cununia civilă se face înainte?',
        a: 'Da. Cununia religioasă se face după cea civilă; aduceți certificatul de căsătorie în copie.',
      },
      { q: 'Cât durează slujba?', a: 'De obicei, mai puțin de o oră.' },
    ],
  },

  spovedanie: {
    seoTitle: 'Spovedanie în Botoșani · Program, pregătire și Sfânta Împărtășanie',
    seoDescription:
      'Taina Spovedaniei la Parohia „Sfânta Cuvioasă Teodora de la Sihla” din Botoșani: programul de spovedit, cum vă pregătiți, ce este Sfânta Împărtășanie.',
    titlu: 'Întoarcerea acasă',
    intro:
      'Oricât de departe am fi ajuns, Dumnezeu ne așteaptă ca tatăl din pilda fiului risipitor. Spovedania este drumul înapoi spre casă.',
    ceEste: {
      titlu: 'Ce este Spovedania',
      paragrafe: [
        'În Taina Spovedaniei îi mărturisim lui Dumnezeu, în fața preotului, greșelile care ne apasă, iar prin rugăciunea de dezlegare primim iertarea lor. Preotul nu este judecător, ci martor și părinte: și el se spovedește și știe cât de greu se rostesc unele lucruri.',
        'Tot ce se spune la spovedanie rămâne între om, duhovnic și Dumnezeu. Taina spovedaniei nu se dezvăluie niciodată.',
      ],
    },
    citat: {
      text: 'Dacă mărturisim păcatele noastre, El este credincios și drept, ca să ne ierte păcatele și să ne curățească pe noi de toată nedreptatea.',
      sursa: '1 Ioan 1, 9',
    },
    pasiEyebrow: 'Fără teamă',
    pasiTitlu: 'Cum vă pregătiți',
    pasi: [
      {
        titlu: 'Cercetarea conștiinței',
        text: 'Cu o zi înainte, gândiți-vă în liniște la ce v-a îndepărtat de Dumnezeu și de oameni. Puteți nota pe o hârtie, ca să nu uitați.',
      },
      { titlu: 'Împăcarea', text: 'Pe cât ține de dumneavoastră, împăcați-vă cu cei cu care sunteți certați.' },
      {
        titlu: 'Mărturisirea',
        text: 'Spuneți simplu și sincer, fără ocolișuri și fără a da vina pe alții. Părintele vă ajută cu întrebări.',
      },
      {
        titlu: 'Sfatul duhovnicului',
        text: 'Primiți un cuvânt de îndrumare și, uneori, un canon: nu o pedeapsă, ci un leac.',
      },
      { titlu: 'Dezlegarea', text: 'Preotul vă așază epitrahilul pe cap și citește rugăciunea de iertare.' },
      { titlu: 'Sfânta Împărtășanie', text: 'Cu binecuvântarea duhovnicului, vă împărtășiți la Sfânta Liturghie.' },
    ],
    pozaLata: { img: '/taine/spovedanie-carte.webp', alt: 'Carte de rugăciuni, metanier și lumânare aprinsă' },
    alDoilea: {
      eyebrow: 'Pâinea vieții',
      titlu: 'Sfânta Împărtășanie',
      paragrafe: [
        'Spovedania ne curăță, iar Împărtășania ne hrănește. În Sfântul Potir primim Însuși Trupul și Sângele lui Hristos, spre iertarea păcatelor și spre viața de veci.',
        'Ne pregătim cu post, cu rugăciune și cu spovedanie. Pentru copii, pentru bolnavi sau în situații deosebite, părintele rânduiește după puterea fiecăruia.',
      ],
      img: '/taine/impartasanie.webp',
      alt: 'Sfântul Potir, în mâinile preotului',
    },
    gand: {
      titlu: 'Dacă nu v-ați mai spovedit de mult',
      text: 'Nu vă temeți și nu vă rușinați. Nu există păcat mai mare decât mila lui Dumnezeu. Veniți așa cum sunteți: primul pas e cel mai greu, iar după el vine ușurarea.',
    },
    intrebari: [
      {
        q: 'Când și unde se spovedește?',
        a: 'Joi, vineri și sâmbătă, de la ora 16:00, în casa de prăznuire din curtea Bisericii „Buna-Vestire”.',
      },
      {
        q: 'Cât de des e bine să mă spovedesc?',
        a: 'Măcar în cele patru posturi de peste an. Mai des, după sfatul duhovnicului.',
      },
      {
        q: 'Nu știu ce să spun. Ce fac?',
        a: 'Spuneți-i părintelui că este prima dată sau că nu știți cum să începeți. Vă ajută el, cu întrebări.',
      },
      {
        q: 'Se spovedesc și copiii?',
        a: 'Da, de obicei de pe la 7 ani. Până atunci, copiii se împărtășesc fără spovedanie.',
      },
    ],
  },

  maslu: {
    seoTitle: 'Sfântul Maslu în Botoșani · În fiecare vineri, la Biserica „Buna-Vestire”',
    seoDescription:
      'Taina Sfântului Maslu la Parohia „Sfânta Cuvioasă Teodora de la Sihla” din Botoșani: în fiecare vineri, de la ora 8:30. Ce este Maslul, cum decurge slujba și Maslul la casa bolnavului.',
    titlu: 'Rugăciune pentru vindecare',
    intro:
      'Când trupul sau sufletul sunt bolnave, Biserica nu ne lasă singuri. La Sfântul Maslu, toți cei de față se roagă pentru cei aflați în suferință.',
    ceEste: {
      titlu: 'Ce este Sfântul Maslu',
      paragrafe: [
        'Sfântul Maslu este Taina în care, prin rugăciunea preotului și ungerea cu untdelemn sfințit, credinciosul primește harul vindecării sufletești și trupești și iertarea păcatelor.',
        'Nu este o slujbă doar pentru cei aflați pe patul de moarte, cum se crede uneori. Este pentru oricine poartă o boală, o durere sau o apăsare.',
      ],
    },
    citat: {
      text: 'Este cineva bolnav între voi? Să cheme preoții Bisericii și să se roage pentru el, ungându-l cu untdelemn, în numele Domnului.',
      sursa: 'Iacov 5, 14',
    },
    pasi: [
      { titlu: 'Aghiasma Mică', text: 'La noi, slujba începe cu sfințirea apei.' },
      { titlu: 'Pomelnicele', text: 'Se citesc numele celor pentru care ne rugăm.' },
      {
        titlu: 'Apostolul și Evanghelia',
        text: 'Se citesc șapte pericope din Apostol și șapte din Evanghelie, despre vindecare și iertare.',
      },
      {
        titlu: 'Sfințirea untdelemnului',
        text: 'Preotul se roagă ca untdelemnul să fie spre tămăduirea celor ce se vor unge cu el.',
      },
      { titlu: 'Ungerea', text: 'Credincioșii sunt unși cu untdelemnul sfințit.' },
      {
        titlu: 'Sfânta Evanghelie',
        text: 'La sfârșit, Sfânta Evanghelie este ținută deschisă deasupra capetelor celor de față.',
      },
    ],
    alDoilea: {
      eyebrow: 'Pentru cei care nu pot veni',
      titlu: 'Maslul la casa bolnavului',
      paragrafe: [
        'Dacă cineva drag este țintuit la pat, părintele vine acasă sau la spital. Sunați-l și stabiliți împreună ziua.',
        'Pregătiți o masă curată, cu o icoană, o lumânare, puțină făină și untdelemn.',
      ],
      img: '/taine/maslu-acasa.webp',
      alt: 'Preotul îl unge cu untdelemn sfințit pe un bolnav, acasă',
      flacari: [],
    },
    gand: {
      titlu: 'Un gând pentru cei aflați în suferință',
      text: 'Boala nu este semn că Dumnezeu v-a părăsit. Uneori El vindecă trupul, alteori dă putere și pace. Întotdeauna însă rămâne lângă cel care Îl cheamă.',
    },
    intrebari: [
      {
        q: 'Când se face Maslul?',
        a: 'În fiecare vineri, de la ora 8:30, la Biserica „Buna-Vestire”, împreună cu slujba Aghiasmei Mici.',
      },
      { q: 'Ce aduc?', a: 'Un pomelnic cu numele celor vii. După obicei, puteți aduce ulei, făină și o lumânare.' },
      { q: 'Pot veni dacă nu sunt bolnav?', a: 'Da. Ne rugăm și pentru cei dragi, și pentru sănătatea sufletului.' },
      { q: 'Vine părintele și acasă?', a: 'Da, pentru bolnavii care nu se pot deplasa. Sunați-l și stabiliți ziua.' },
    ],
  },

  parastase: {
    seoTitle: 'Parastase și pomeniri în Botoșani · Slujba de pomenire a celor adormiți',
    seoDescription:
      'Parastase la Parohia „Sfânta Cuvioasă Teodora de la Sihla” din Botoșani: slujba de pomenire de sâmbătă, când se fac pomenirile, ce aduceți și cum trimiteți pomelnicul.',
    titlu: 'Îi purtăm în rugăciune',
    intro:
      'Cei dragi care au plecat dintre noi nu sunt uitați. În rugăciunea Bisericii, cei vii și cei adormiți rămân împreună.',
    ceEste: {
      titlu: 'De ce îi pomenim pe cei adormiți',
      paragrafe: [
        'Credem că moartea nu rupe legătura dragostei. La parastas ne rugăm ca Dumnezeu să-i ierte pe cei adormiți și să-i odihnească „unde nu este durere, nici întristare, nici suspin”.',
        'Coliva de grâu este mărturisirea credinței în Înviere: așa cum bobul îngropat în pământ răsare, și trupurile noastre vor învia.',
      ],
    },
    citat: {
      text: 'Eu sunt învierea și viața; cel ce crede în Mine, chiar dacă va muri, va trăi.',
      sursa: 'Ioan 11, 25',
    },
    pasiEyebrow: 'După rânduială',
    pasiTitlu: 'Când se fac pomenirile',
    pasi: [
      { titlu: 'La trei zile', text: 'De obicei, în ziua înmormântării.' },
      { titlu: 'La nouă zile', text: 'A doua pomenire de după adormire.' },
      { titlu: 'La patruzeci de zile', text: 'Pomenirea cea mai însemnată, când familia se adună la biserică.' },
      { titlu: 'La trei, șase și nouă luni', text: 'Pomenirile din primul an.' },
      { titlu: 'La un an și în fiecare an', text: 'Până la șapte ani, după rânduiala păstrată din bătrâni.' },
      { titlu: 'Sâmbăta', text: 'La slujba de pomenire de sâmbătă dimineața și în Sâmbetele morților.' },
    ],
    alDoilea: {
      eyebrow: 'Numele celor dragi',
      titlu: 'Pomelnicul',
      paragrafe: [
        'Scrieți pe o foaie prenumele celor adormiți, cu numele de botez. Le puteți trimite și online, de pe site, iar ei vor fi pomeniți la Sfânta Liturghie.',
        'Pomenirea de la Sfânta Liturghie este cea mai mare rugăciune pe care o putem face pentru ei.',
      ],
      img: '/taine/pomelnic.webp',
      alt: 'Pomelnic scris de mână, lângă o lumânare aprinsă și colivă',
    },
    gand: {
      titlu: 'Un gând pentru cei îndurerați',
      text: 'Dorul nu trece, dar se poate preface în rugăciune. De fiecare dată când aprindeți o lumânare și le rostiți numele, sunteți din nou împreună.',
    },
    intrebari: [
      { q: 'Când este slujba de pomenire?', a: 'Sâmbăta, la ora 9:30, la Biserica „Buna-Vestire”.' },
      { q: 'Ce aduc la parastas?', a: 'Pomelnicul, coliva și lumânările, vinul și prescurile.' },
      {
        q: 'Pot trimite pomelnicul fără să vin?',
        a: 'Da. Pe site, la donații, puteți scrie prenumele celor adormiți; sunt pomeniți la Sfânta Liturghie.',
      },
      {
        q: 'Se poate face parastas și în altă zi?',
        a: 'Da, cu programare. Sunați-l pe părinte și stabiliți împreună.',
      },
    ],
  },

  inmormantare: {
    seoTitle: 'Slujba înmormântării în Botoșani · Ce aveți de făcut și cum vă ajută părintele',
    seoDescription:
      'Slujba înmormântării la Parohia „Sfânta Cuvioasă Teodora de la Sihla” din Botoșani: pe cine sunați, ce aveți de făcut și când se fac pomenirile.',
    titlu: 'Nădejdea Învierii',
    intro:
      'Când pleacă cineva drag, cuvintele sunt puține. Biserica vă stă alături cu rugăciunea și cu nădejdea că despărțirea nu este pentru totdeauna.',
    ceEste: {
      titlu: 'Ce este slujba înmormântării',
      paragrafe: [
        'Prin slujba înmormântării, Biserica îl petrece pe cel adormit pe drumul spre veșnicie și se roagă pentru iertarea păcatelor lui. Cântările vorbesc despre scurtimea vieții, dar mai ales despre Înviere.',
        'Lumânările aprinse, tămâia și „Veșnica pomenire” sunt felul în care îi spunem celui plecat că nu este singur și că nu va fi uitat.',
      ],
    },
    citat: {
      text: 'Despre cei ce au adormit, nu voim să fiți în neștiință, ca să nu vă întristați, ca ceilalți, care nu au nădejde.',
      sursa: '1 Tesaloniceni 4, 13',
    },
    pasiEyebrow: 'Pas cu pas',
    pasiTitlu: 'Ce aveți de făcut',
    pasi: [
      { titlu: 'Sunați-l pe părinte', text: 'Cât mai repede, ca să stabiliți împreună ziua și ora slujbei.' },
      {
        titlu: 'Priveghiul',
        text: 'În serile dinaintea înmormântării, familia și apropiații se roagă la căpătâiul celui adormit.',
      },
      {
        titlu: 'Slujba înmormântării',
        text: 'Se săvârșește în ziua stabilită, cu toți cei care vor să-și ia rămas-bun.',
      },
      { titlu: 'Drumul spre cimitir', text: 'Cel adormit este petrecut cu rugăciune până la locul de veci.' },
      { titlu: 'La mormânt', text: 'Preotul rostește rugăciunea de la urmă și se cântă „Veșnica pomenire”.' },
      { titlu: 'Pomenirile', text: 'Urmează parastasele: la trei, la nouă și la patruzeci de zile.' },
    ],
    alDoilea: {
      eyebrow: 'Alături de familie',
      titlu: 'Nu sunteți singuri',
      paragrafe: [
        'În zilele acestea aveți multe de hotărât și puțină putere. Părintele vă îndrumă cu tot ce ține de rânduiala Bisericii: ce se pregătește, ce se citește, când se fac pomenirile.',
        'Dacă vă e greu să vorbiți, scrieți un mesaj. Vă sună el.',
      ],
      img: '/taine/cadelnita.webp',
      alt: 'Cădelnița, lumânări aprinse și flori albe',
    },
    gand: {
      titlu: 'Un gând de mângâiere',
      text: 'Plângeți, dacă vă vine să plângeți: și Hristos a plâns la mormântul prietenului Său, Lazăr. Dar nu plângeți fără nădejde. Cel care a înviat a treia zi ne-a făgăduit că ne vom revedea.',
    },
    intrebari: [
      { q: 'Ce acte trebuie?', a: 'Certificatul de deces.' },
      {
        q: 'Când îl sun pe părinte?',
        a: 'Cât mai repede după ce s-a întâmplat. Stabiliți împreună ziua și ora și vă spune ce aveți de pregătit.',
      },
      {
        q: 'Ce trebuie să pregătim?',
        a: 'Părintele vă spune exact, la telefon, ce se pregătește pentru slujbă și pentru pomenire.',
      },
      {
        q: 'Când se fac pomenirile?',
        a: 'La trei, la nouă și la patruzeci de zile, apoi după rânduială. Găsiți amănunte pe pagina „Parastase și pomeniri”.',
      },
    ],
  },

  sfestanie: {
    seoTitle: 'Sfeștanie în Botoșani · Sfințirea casei și alte binecuvântări',
    seoDescription:
      'Sfeștanie la Parohia „Sfânta Cuvioasă Teodora de la Sihla” din Botoșani: sfințirea casei, cum pregătiți locuința, binecuvântarea mașinii și rugăciunile de la nașterea pruncului.',
    titlu: 'Binecuvântarea casei',
    intro:
      'Casa în care se face rugăciune devine o mică biserică. Prin sfeștanie, cereți ca Dumnezeu să locuiască împreună cu familia dumneavoastră.',
    ceEste: {
      titlu: 'Ce este sfeștania',
      paragrafe: [
        'Sfeștania este slujba de sfințire a apei și de binecuvântare a casei. Preotul se roagă pentru sănătatea, pacea și buna înțelegere a celor care locuiesc acolo și stropește cu aghiasmă fiecare încăpere.',
        'Se face la mutarea într-o casă nouă, o dată pe an sau ori de câte ori simțiți nevoia.',
      ],
    },
    citat: { text: 'Astăzi s-a făcut mântuire casei acesteia.', sursa: 'Luca 19, 9' },
    pasiEyebrow: 'Înainte să vină părintele',
    pasiTitlu: 'Cum pregătiți casa',
    pasi: [
      { titlu: 'O masă curată', text: 'Cu față de masă albă, așezată, dacă se poate, spre răsărit.' },
      { titlu: 'Un vas cu apă', text: 'Apă curată, din care se va face aghiasma.' },
      { titlu: 'Busuioc', text: 'Un mănunchi, cu care părintele stropește casa.' },
      { titlu: 'Icoană și lumânare', text: 'O icoană așezată pe masă și o lumânare aprinsă.' },
      { titlu: 'Pomelnicul familiei', text: 'Numele celor din casă, pentru care se face rugăciunea.' },
      { titlu: 'Toți ai casei', text: 'E bine ca toată familia să fie de față la rugăciune.' },
    ],
    pozaLata: {
      img: '/taine/sfestanie-masa.webp',
      alt: 'Masa pregătită pentru sfeștanie: apă, busuioc, icoană și lumânare',
    },
    alDoilea: {
      eyebrow: 'La cerere',
      titlu: 'Și alte binecuvântări',
      paragrafe: [
        'Tot la cerere, părintele binecuvântează mașina sau locul de muncă.',
        'La nașterea unui prunc se citesc rugăciunile rânduite pentru mamă și copil, în ziua a opta și la patruzeci de zile, când sunt aduși la biserică.',
      ],
      img: '/taine/molitfa.webp',
      alt: 'Mamă cu pruncul în brațe, în fața icoanei Maicii Domnului',
    },
    gand: {
      titlu: 'Un gând pentru familie',
      text: 'Aghiasma sfințește pereții, dar casa o fac oamenii. Păstrați în ea rugăciunea, iertarea și vorba bună, și binecuvântarea va rămâne.',
    },
    intrebari: [
      { q: 'Când se poate face sfeștania?', a: 'Cu programare, în ziua stabilită împreună cu părintele.' },
      { q: 'Cât durează?', a: 'De obicei, cam o jumătate de oră.' },
      { q: 'Se face și la apartament?', a: 'Da, în orice locuință: casă, apartament sau garsonieră.' },
      { q: 'Ce fac cu aghiasma rămasă?', a: 'O păstrați într-un loc curat, lângă icoane.' },
    ],
  },
};

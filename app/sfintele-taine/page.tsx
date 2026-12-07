import type { Metadata } from 'next';
import Link from 'next/link';
import { Phone, MessageCircle, CalendarDays, MapPin, FileText, ScrollText, ArrowDown } from 'lucide-react';
import { FadeIn } from '@/components/magicui/fade-in';
import { SectionEyebrow } from '@/components/site/section-eyebrow';
import { Brau } from '@/components/site/brau';
import { Faq } from '@/components/site/faq';
import { getImages } from '@/lib/images';
import { SITE_URL } from '@/lib/site';
import { PAROH_TELEFON } from '@/lib/firme';
import { LOC_SLUJBE } from '@/lib/program-slujbe';

export const metadata: Metadata = {
  title: 'Sfintele Taine și slujbe · Servicii religioase în Botoșani',
  description:
    'Botez, cununie, spovedanie, Sfântul Maslu, parastase, sfeștanii și înmormântări la Parohia „Sfânta Cuvioasă Teodora de la Sihla” din Botoșani. Ce acte trebuie și cum faceți programarea la părinte.',
  alternates: { canonical: `${SITE_URL}/sfintele-taine` },
  openGraph: {
    title: 'Sfintele Taine și slujbe — Parohia Sf. Cuv. Teodora de la Sihla, Botoșani',
    description: 'Botez, cununie, spovedanie, Maslu, parastase: ce acte trebuie și programarea la părinte.',
  },
};

const TEL = PAROH_TELEFON.replace(/\s/g, '');
const WA = (text: string) => `https://wa.me/4${TEL}?text=${encodeURIComponent(text)}`;

type Taina = {
  id: string;
  titlu: string;
  subtitlu: string;
  simbol: string;
  text: string;
  acte?: string[];
  aduceti?: string[];
  cand?: string;
  mesaj: string;
};

const TAINE: Taina[] = [
  {
    id: 'botez',
    titlu: 'Sfântul Botez',
    subtitlu: 'Nașterea din nou, prin apă și prin Duh',
    simbol: '✢',
    text: 'Prin Botez, pruncul devine fiu al lui Dumnezeu și mădular al Bisericii. Botezul se face cu programare, de obicei după Sfânta Liturghie.',
    acte: [
      'Certificatul de naștere al copilului (copie)',
      'Actele de identitate ale părinților și ale nașilor',
      'Certificatul de căsătorie religioasă al nașilor, dacă sunt căsătoriți',
    ],
    aduceti: ['Lumânarea de botez', 'Trusoul: cămășuța albă, prosopul și scutecul', 'Un prosop pentru preot'],
    mesaj: 'Bună ziua, părinte! Aș dori să programez un botez.',
  },
  {
    id: 'cununie',
    titlu: 'Taina Cununiei',
    subtitlu: 'Binecuvântarea familiei creștine',
    simbol: '♁',
    text: 'Mirii se pregătesc prin spovedanie și împărtășanie. Cununia religioasă se face după cea civilă. În posturi nu se fac cununii, așa că e bine să vorbiți cu părintele din timp.',
    acte: [
      'Certificatul de căsătorie civilă (original și copie)',
      'Actele de identitate ale mirilor și ale nașilor',
      'Certificatele de botez ale mirilor, dacă le aveți',
      'Dacă mirii nu sunt din parohie: acordul (biletul de voie) de la parohia lor',
    ],
    aduceti: ['Lumânările de cununie', 'Verighetele', 'Ștergarul (prosopul) și batistele'],
    mesaj: 'Bună ziua, părinte! Aș dori să vorbim despre o cununie religioasă.',
  },
  {
    id: 'spovedanie',
    titlu: 'Spovedania și Împărtășania',
    subtitlu: 'Taina pocăinței și a iertării',
    simbol: '☦',
    text: 'Părintele Cătălin Ailenei spovedește în casa de prăznuire din curtea Bisericii „Buna-Vestire”. Pentru Sfânta Împărtășanie vă pregătiți cu post, rugăciune și spovedanie.',
    cand: 'Joi, vineri și sâmbătă, de la ora 16:00',
    mesaj: 'Bună ziua, părinte! Aș dori să mă spovedesc.',
  },
  {
    id: 'maslu',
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
    titlu: 'Slujba înmormântării',
    subtitlu: 'Petrecerea la cele veșnice',
    simbol: '✞',
    text: 'Sunați-l pe părinte cât mai repede, ca să stabiliți împreună ziua și ora. Vă îndrumă și cu toate rânduielile.',
    acte: ['Certificatul de deces', 'Actul de identitate al celui adormit (copie)'],
    mesaj: 'Bună ziua, părinte! Avem nevoie de o slujbă de înmormântare.',
  },
  {
    id: 'sfestanie',
    titlu: 'Sfeștanie și binecuvântări',
    subtitlu: 'Casă, mașină, loc de muncă',
    simbol: '❈',
    text: 'Părintele vine să sfințească locuința, mașina sau locul de muncă. Tot la cerere se citesc molitfele de la naștere (ziua a 8-a și a 40-a) și alte rugăciuni.',
    mesaj: 'Bună ziua, părinte! Aș dori o sfeștanie / o binecuvântare.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'Cum fac programarea pentru botez sau cununie?',
    a: `Îl sunați pe părintele Cătălin Ailenei la ${PAROH_TELEFON} sau îi scrieți pe WhatsApp. Stabiliți împreună data și ora, iar părintele vă spune ce mai e nevoie.`,
  },
  {
    q: 'Unde se fac slujbele?',
    a: `Până se termină zidirea bisericii, slujbele se săvârșesc la ${LOC_SLUJBE.nume}, ${LOC_SLUJBE.adresa}. Spovedania are loc în casa de prăznuire din curtea bisericii.`,
  },
  {
    q: 'Când se spovedește?',
    a: 'Joi, vineri și sâmbătă, de la ora 16:00, în casa de prăznuire din curtea Bisericii „Buna-Vestire”.',
  },
  {
    q: 'Se pot face cununii în post?',
    a: 'Nu. În posturi și în anumite zile de sărbătoare nu se săvârșesc cununii, de aceea e bine să vorbiți cu părintele din timp.',
  },
  {
    q: 'Pot da numele pentru pomenire fără să vin la biserică?',
    a: 'Da. Pe site, la donații, puteți scrie prenumele celor vii și ale celor adormiți. Sunt pomeniți la Sfânta Liturghie.',
  },
];

export default async function SfinteleTainePage() {
  const IMG = await getImages();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };

  return (
    <div className="bg-cream">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-[#2a0b08] text-cream">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={IMG.liturghie} alt="" aria-hidden className="absolute inset-0 -z-20 h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#1f0906]/80 via-[#2a0b08]/70 to-[#2a0b08]" />
        <div className="container max-w-4xl py-20 text-center sm:py-28">
          <p className="font-ceremonial text-[11px] uppercase tracking-[0.26em] text-gold">Servicii religioase în Botoșani</p>
          <h1 className="mt-3 font-display text-4xl leading-tight !text-cream sm:text-6xl">Sfintele Taine și slujbe</h1>
          <Brau dark className="mt-6" />
          <p className="mx-auto mt-5 max-w-2xl text-[16px] leading-relaxed text-cream/85 sm:text-lg">
            Botez, cununie, spovedanie, Sfântul Maslu, parastase și sfeștanii. Aici găsiți ce acte trebuie și cum faceți programarea la părinte.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={`tel:${TEL}`}
              className="inline-flex min-h-[54px] items-center gap-2 rounded-full bg-gradient-to-r from-[#EAC784] via-[#f5dca6] to-[#c9a361] px-7 font-ceremonial text-[13px] uppercase tracking-[0.16em] text-burgundy-dark shadow-lg"
            >
              <Phone className="h-5 w-5" /> Sunați la părinte
            </a>
            <a
              href={WA('Bună ziua, părinte!')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[50px] items-center gap-2 rounded-full border border-cream/40 px-6 font-ceremonial text-[12px] uppercase tracking-[0.16em] text-cream hover:bg-cream hover:text-burgundy"
            >
              <MessageCircle className="h-5 w-5" /> WhatsApp
            </a>
          </div>
          <nav aria-label="Taine" className="mx-auto mt-10 flex max-w-3xl flex-wrap justify-center gap-2">
            {TAINE.map((t) => (
              <a key={t.id} href={`#${t.id}`} className="rounded-full bg-white/10 px-3.5 py-1.5 text-[13px] text-cream ring-1 ring-white/20 backdrop-blur hover:bg-white/20">
                {t.titlu}
              </a>
            ))}
          </nav>
          <ArrowDown className="mx-auto mt-8 h-5 w-5 animate-bounce text-gold/80" />
        </div>
      </section>

      {/* TAINELE */}
      <section className="container max-w-5xl py-14 sm:py-20">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {TAINE.map((t, i) => (
            <FadeIn key={t.id} delay={Math.min(i, 3) * 0.05}>
              <article
                id={t.id}
                className="relative flex h-full scroll-mt-28 flex-col overflow-hidden rounded-3xl border border-gold/35 bg-gradient-to-br from-white via-cream-card to-white p-6 shadow-[0_30px_70px_-50px_rgba(101,26,20,0.6)] sm:p-7"
              >
                <span aria-hidden className="pointer-events-none absolute -right-4 -top-6 font-display text-[120px] leading-none text-gold/15">
                  {t.simbol}
                </span>
                <p className="font-ceremonial text-[11px] uppercase tracking-[0.2em] text-burgundy/70">{t.subtitlu}</p>
                <h2 className="mt-1.5 font-display text-2xl text-burgundy sm:text-3xl">{t.titlu}</h2>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{t.text}</p>

                {t.cand && (
                  <p className="mt-4 inline-flex items-start gap-2 rounded-2xl bg-burgundy/5 px-3.5 py-2.5 text-[14px] font-semibold text-burgundy ring-1 ring-burgundy/10">
                    <CalendarDays className="mt-0.5 h-4 w-4 shrink-0" /> {t.cand}
                  </p>
                )}

                {t.acte && (
                  <div className="mt-4">
                    <p className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wider text-navy">
                      <FileText className="h-4 w-4 text-burgundy" /> Acte necesare
                    </p>
                    <ul className="mt-2 space-y-1.5 text-[14px] text-ink">
                      {t.acte.map((a) => (
                        <li key={a} className="flex gap-2">
                          <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rotate-45 bg-gold-dark" />
                          {a}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {t.aduceti && (
                  <div className="mt-4">
                    <p className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wider text-navy">
                      <ScrollText className="h-4 w-4 text-burgundy" /> Ce aduceți
                    </p>
                    <ul className="mt-2 space-y-1.5 text-[14px] text-ink">
                      {t.aduceti.map((a) => (
                        <li key={a} className="flex gap-2">
                          <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rotate-45 bg-gold-dark" />
                          {a}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-auto flex flex-wrap gap-2 pt-6">
                  <a
                    href={`tel:${TEL}`}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-r from-burgundy to-burgundy-light px-5 text-sm font-semibold text-cream shadow"
                  >
                    <Phone className="h-4 w-4" /> Programare
                  </a>
                  <a
                    href={WA(t.mesaj)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-gold/50 bg-white px-5 text-sm font-semibold text-navy"
                  >
                    <MessageCircle className="h-4 w-4 text-[#25D366]" /> WhatsApp
                  </a>
                </div>
              </article>
            </FadeIn>
          ))}
        </div>
        <p className="mt-8 text-center text-[13px] italic text-ink-soft">
          Lista actelor este orientativă. Părintele vă spune la programare dacă mai e nevoie de ceva.
        </p>
      </section>

      {/* LOC */}
      <section className="container max-w-4xl pb-6">
        <div className="rounded-3xl border border-gold/40 bg-[#2a0b08] p-6 text-center text-cream sm:p-10">
          <SectionEyebrow align="center" className="!text-gold">
            Unde ne găsiți
          </SectionEyebrow>
          <p className="mt-2 font-display text-2xl !text-cream sm:text-3xl">{LOC_SLUJBE.nume}</p>
          <p className="mt-1 text-cream/80">{LOC_SLUJBE.adresa} · spovedania, în casa de prăznuire din curtea bisericii</p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={LOC_SLUJBE.harta}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-cream/40 px-6 text-sm font-semibold text-cream hover:bg-cream hover:text-burgundy"
            >
              <MapPin className="h-4 w-4" /> Deschide harta
            </a>
            <Link
              href="/#program"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-cream/40 px-6 text-sm font-semibold text-cream hover:bg-cream hover:text-burgundy"
            >
              <CalendarDays className="h-4 w-4" /> Programul slujbelor
            </Link>
          </div>
        </div>
      </section>

      <Faq items={FAQ_ITEMS} />
    </div>
  );
}

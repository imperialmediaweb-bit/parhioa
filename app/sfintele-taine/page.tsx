import type { Metadata } from 'next';
import Link from 'next/link';
import { Phone, MessageCircle, CalendarDays, MapPin, FileText, ScrollText } from 'lucide-react';
import { FadeIn } from '@/components/magicui/fade-in';
import { Brau } from '@/components/site/brau';
import { Faq } from '@/components/site/faq';
import { PortalHero } from '@/components/taine/portal-hero';
import { ArchImage, TitluViu, Cruce } from '@/components/taine/arch-image';
import { Flacari } from '@/components/taine/flacari';
import { TAINE, TEL, WA, type Taina } from '@/lib/taine';
import { PAGINI_TAINE } from '@/lib/taine-pagini';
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
    images: [`${SITE_URL}/taine/cununie.jpg`],
  },
};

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

const NUMERE = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const MARI = TAINE.slice(0, 4);
const ALTE = TAINE.slice(4);

function Lista({
  titlu,
  icon: Icon,
  items,
  dark,
}: {
  titlu: string;
  icon: typeof FileText;
  items: string[];
  dark?: boolean;
}) {
  return (
    <div className="mt-5">
      <p
        className={`flex items-center gap-1.5 font-ceremonial text-[11.5px] uppercase tracking-[0.18em] ${dark ? 'text-gold' : 'text-burgundy'}`}
      >
        <Icon className="h-4 w-4" /> {titlu}
      </p>
      <ul className={`mt-2.5 space-y-2 text-[15px] ${dark ? 'text-cream/90' : 'text-ink'}`}>
        {items.map((a) => (
          <li key={a} className="flex gap-2.5">
            <span className="mt-[8px] h-1.5 w-1.5 shrink-0 rotate-45 bg-gold-dark" />
            {a}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Butoane({ t, dark }: { t: Taina; dark?: boolean }) {
  return (
    <div className="mt-7 flex flex-wrap gap-2">
      <a
        href={`tel:${TEL}`}
        className={`inline-flex min-h-[48px] items-center gap-2 rounded-full px-5 text-sm font-semibold shadow-lg sm:px-6 transition hover:-translate-y-0.5 ${
          dark
            ? 'bg-gradient-to-r from-[#EAC784] via-[#f5dca6] to-[#c9a361] text-burgundy-dark'
            : 'bg-gradient-to-r from-burgundy to-burgundy-light text-cream'
        }`}
      >
        <Phone className="h-4 w-4" /> Programare
      </a>
      <a
        href={WA(t.mesaj)}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex min-h-[48px] items-center gap-2 rounded-full border px-5 text-sm font-semibold sm:px-6 transition hover:-translate-y-0.5 ${
          dark ? 'border-cream/40 text-cream hover:bg-cream hover:text-burgundy' : 'border-gold/60 bg-white text-navy'
        }`}
      >
        <MessageCircle className="h-4 w-4 text-[#25D366]" /> WhatsApp
      </a>
    </div>
  );
}

export default async function SfinteleTainePage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <div className="bg-cream">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <PortalHero tel={TEL} wa={WA('Bună ziua, părinte!')} />

      {/* cuprins: fiecare taină, cu poza ei */}
      <nav
        aria-label="Sfintele Taine"
        className="relative z-10 border-y border-gold/30 bg-gradient-to-b from-cream-card to-cream"
      >
        <div className="container flex max-w-6xl gap-3 overflow-x-auto py-5 [scrollbar-width:none] sm:justify-center [&::-webkit-scrollbar]:hidden">
          {TAINE.map((t) => (
            <a
              key={t.id}
              href={`#${t.id}`}
              className="group flex w-[86px] shrink-0 flex-col items-center gap-2 text-center sm:w-[104px]"
            >
              <span className="block h-[70px] w-[70px] rounded-full bg-gradient-to-b from-[#f5dca6] to-[#b88a2e] p-[2.5px] shadow-md transition group-hover:scale-105 sm:h-[84px] sm:w-[84px]">
                <img
                  src={t.img}
                  alt=""
                  loading="lazy"
                  fetchPriority="low"
                  className="h-full w-full rounded-full border-2 border-cream object-cover"
                />
              </span>
              <span className="font-ceremonial text-[10.5px] uppercase leading-tight tracking-[0.08em] text-burgundy sm:text-[11.5px]">
                {t.titlu
                  .replace('Sfântul ', '')
                  .replace('Taina ', '')
                  .replace('Slujba ', '')
                  .replace(' și Împărtășania', '')
                  .replace(' și pomeniri', '')
                  .replace(' și binecuvântări', '')}
              </span>
            </a>
          ))}
        </div>
      </nav>

      {/* cele patru Taine mari: secțiuni întregi, alternând deschis / închis */}
      {MARI.map((t, i) => {
        const dark = i % 2 === 1;
        const flip = i % 2 === 1;
        return (
          <section
            key={t.id}
            id={t.id}
            className={`relative scroll-mt-20 overflow-hidden py-16 sm:py-24 ${dark ? 'bg-[#2a0b08] text-cream' : 'bg-gradient-to-b from-cream to-cream-card/60'}`}
          >
            {/* numărul mare și crucea, în fundal */}
            <span
              aria-hidden
              className={`pointer-events-none absolute -top-6 select-none font-display text-[200px] leading-none sm:text-[300px] ${flip ? 'left-2 sm:left-10' : 'right-2 sm:right-10'} ${dark ? 'text-gold/[0.07]' : 'text-burgundy/[0.05]'}`}
            >
              {NUMERE[i]}
            </span>
            <div className="container relative grid max-w-6xl grid-cols-1 items-center gap-12 md:grid-cols-2 md:gap-16">
              <div className={flip ? 'md:order-2' : ''}>
                <ArchImage
                  src={t.img}
                  alt={t.alt}
                  detail={t.detail}
                  detailAlt={t.detailAlt}
                  dark={dark}
                  flip={flip}
                  ratio={t.ratio}
                  flacari={t.flacari}
                />
              </div>
              <div className={`${flip ? 'md:order-1' : ''} pt-4 md:pt-0`}>
                <FadeIn>
                  <p
                    className={`flex items-center gap-2.5 font-ceremonial text-[11.5px] uppercase tracking-[0.24em] ${dark ? 'text-gold' : 'text-burgundy/80'}`}
                  >
                    <Cruce className="h-5 w-4" /> {t.subtitlu}
                  </p>
                </FadeIn>
                <TitluViu
                  text={t.titlu}
                  className={`mt-3 font-display text-4xl leading-[1.08] sm:text-5xl ${dark ? '!text-cream' : 'text-burgundy'}`}
                />
                <FadeIn delay={0.1}>
                  <Brau dark={dark} className="mt-5 justify-start" />
                  <p
                    className={`mt-5 whitespace-pre-line text-[16.5px] leading-relaxed ${dark ? 'text-cream/85' : 'text-ink-muted'}`}
                  >
                    {t.text}
                  </p>
                  {t.cand && (
                    <p
                      className={`mt-5 inline-flex items-start gap-2 rounded-2xl px-4 py-3 text-[15px] font-semibold ${
                        dark
                          ? 'bg-gold/15 text-gold ring-1 ring-gold/40'
                          : 'bg-burgundy/5 text-burgundy ring-1 ring-burgundy/15'
                      }`}
                    >
                      <CalendarDays className="mt-0.5 h-4 w-4 shrink-0" /> {t.cand}
                    </p>
                  )}
                  {t.acte && <Lista titlu="Acte necesare" icon={FileText} items={t.acte} dark={dark} />}
                  {t.aduceti && <Lista titlu="Ce aduceți" icon={ScrollText} items={t.aduceti} dark={dark} />}
                  <Butoane t={t} dark={dark} />
                  {PAGINI_TAINE[t.id] && (
                    <Link
                      href={`/sfintele-taine/${t.id}`}
                      className={`mt-5 inline-flex items-center gap-2 font-ceremonial text-[12.5px] uppercase tracking-[0.16em] underline-offset-4 hover:underline ${dark ? 'text-gold' : 'text-burgundy'}`}
                    >
                      Citiți mai mult&nbsp;→
                    </Link>
                  )}
                </FadeIn>
              </div>
            </div>
          </section>
        );
      })}

      {/* celelalte slujbe: carduri cu poză în arc */}
      <section className="relative bg-gradient-to-b from-cream-card/60 to-cream py-16 sm:py-24">
        <div className="container max-w-6xl">
          <div className="text-center">
            <p className="font-ceremonial text-[11.5px] uppercase tracking-[0.24em] text-burgundy/80">
              Alături de dumneavoastră
            </p>
            <TitluViu text="În toate clipele vieții" className="mt-3 font-display text-3xl text-burgundy sm:text-5xl" />
            <Brau className="mt-5" />
          </div>
          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {ALTE.map((t, i) => (
              <FadeIn key={t.id} delay={i * 0.08}>
                <article
                  id={t.id}
                  className="group flex h-full scroll-mt-24 flex-col overflow-hidden rounded-b-3xl rounded-t-[220px] border border-gold/40 bg-white shadow-[0_40px_80px_-50px_rgba(101,26,20,0.7)] transition duration-500 hover:-translate-y-1.5"
                >
                  <div className="relative m-2 aspect-[5/4] overflow-hidden rounded-b-2xl rounded-t-[212px]">
                    <div className="absolute left-1/2 top-0 aspect-[3/2] h-full -translate-x-1/2 transition duration-[1400ms] group-hover:scale-110">
                      <img
                        src={t.img}
                        alt={t.alt}
                        loading="lazy"
                        fetchPriority="low"
                        className="h-full w-full object-cover"
                      />
                      <Flacari puncte={t.flacari} />
                    </div>
                    <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#2a0b08]/55 to-transparent" />
                  </div>
                  <div className="flex flex-1 flex-col px-6 pb-7 pt-4">
                    <p className="font-ceremonial text-[11px] uppercase tracking-[0.2em] text-burgundy/70">
                      {t.subtitlu}
                    </p>
                    <h3 className="mt-1.5 font-display text-2xl text-burgundy">{t.titlu}</h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{t.text}</p>
                    {t.cand && (
                      <p className="mt-4 inline-flex items-start gap-2 rounded-2xl bg-burgundy/5 px-3.5 py-2.5 text-[14px] font-semibold text-burgundy ring-1 ring-burgundy/10">
                        <CalendarDays className="mt-0.5 h-4 w-4 shrink-0" /> {t.cand}
                      </p>
                    )}
                    {t.acte && <Lista titlu="Acte necesare" icon={FileText} items={t.acte} />}
                    {t.aduceti && <Lista titlu="Ce aduceți" icon={ScrollText} items={t.aduceti} />}
                    <div className="mt-auto">
                      <Butoane t={t} />
                      {PAGINI_TAINE[t.id] && (
                        <Link
                          href={`/sfintele-taine/${t.id}`}
                          className="mt-4 inline-flex font-ceremonial text-[12px] uppercase tracking-[0.14em] text-burgundy underline-offset-4 hover:underline"
                        >
                          Citiți mai mult&nbsp;→
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              </FadeIn>
            ))}
          </div>
          <p className="mt-10 text-center text-[13px] italic text-ink-soft">
            Lista actelor este orientativă. Părintele vă spune la programare dacă mai e nevoie de ceva.
          </p>
        </div>
      </section>

      {/* chemarea de la final, peste poza Sfântului Potir */}
      <section className="relative isolate overflow-hidden bg-[#1c0705] py-20 text-center text-cream sm:py-28">
        <img
          src="/taine/impartasanie.webp"
          alt=""
          aria-hidden
          loading="lazy"
          fetchPriority="low"
          className="absolute inset-0 -z-20 h-full w-full object-cover opacity-50"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#1c0705] via-[#1c0705]/60 to-[#1c0705]" />
        <div className="container max-w-3xl">
          <Cruce className="mx-auto h-10 w-8 text-gold" />
          <TitluViu text="Vă așteptăm cu drag" className="mt-4 font-display text-4xl !text-cream sm:text-6xl" />
          <Brau dark className="mt-5" />
          <p className="mt-5 font-display text-xl !text-cream sm:text-2xl">{LOC_SLUJBE.nume}</p>
          <p className="mt-1 text-cream/80">
            {LOC_SLUJBE.adresa} · spovedania, în casa de prăznuire din curtea bisericii
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={`tel:${TEL}`}
              className="inline-flex min-h-[54px] items-center gap-2 rounded-full bg-gradient-to-r from-[#EAC784] via-[#f5dca6] to-[#c9a361] px-7 font-ceremonial text-[13px] uppercase tracking-[0.16em] text-burgundy-dark shadow-lg"
            >
              <Phone className="h-5 w-5" /> {PAROH_TELEFON}
            </a>
            <a
              href={LOC_SLUJBE.harta}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[50px] items-center gap-2 rounded-full border border-cream/40 px-6 text-sm font-semibold text-cream hover:bg-cream hover:text-burgundy"
            >
              <MapPin className="h-4 w-4" /> Deschide harta
            </a>
            <Link
              href="/#program"
              className="inline-flex min-h-[50px] items-center gap-2 rounded-full border border-cream/40 px-6 text-sm font-semibold text-cream hover:bg-cream hover:text-burgundy"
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

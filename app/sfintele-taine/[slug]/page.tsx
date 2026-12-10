import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Phone, MessageCircle, FileText, ScrollText, CalendarDays, ArrowLeft } from 'lucide-react';
import { FadeIn } from '@/components/magicui/fade-in';
import { Brau } from '@/components/site/brau';
import { Faq } from '@/components/site/faq';
import { ArchImage, TitluViu, Cruce } from '@/components/taine/arch-image';
import { TAINE, TEL, WA } from '@/lib/taine';
import { PAGINI_TAINE } from '@/lib/taine-pagini';
import { SITE_URL } from '@/lib/site';
import { PAROH_TELEFON } from '@/lib/firme';

export function generateStaticParams() {
  return Object.keys(PAGINI_TAINE).map((slug) => ({ slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await props.params;
  const p = PAGINI_TAINE[params.slug];
  const t = TAINE.find((x) => x.id === params.slug);
  if (!p || !t) return {};
  return {
    title: { absolute: p.seoTitle },
    description: p.seoDescription,
    alternates: { canonical: `${SITE_URL}/sfintele-taine/${params.slug}` },
    openGraph: {
      title: `${t.titlu} — ${p.titlu}`,
      description: p.seoDescription,
      images: [`${SITE_URL}${t.img.replace('.webp', '.jpg')}`],
    },
  };
}

const NUMERE = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

export default async function PaginaTainaPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const p = PAGINI_TAINE[params.slug];
  const t = TAINE.find((x) => x.id === params.slug);
  if (!p || !t) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: p.intrebari.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
  const altele = TAINE.filter((x) => x.id !== t.id);

  const butoane = (dark: boolean) => (
    <div className="mt-7 flex flex-wrap gap-2.5">
      <a
        href={`tel:${TEL}`}
        className={`inline-flex min-h-[52px] items-center gap-2 rounded-full px-7 font-ceremonial text-[13px] uppercase tracking-[0.14em] shadow-lg transition hover:-translate-y-0.5 ${
          dark
            ? 'bg-gradient-to-r from-[#EAC784] via-[#f5dca6] to-[#c9a361] text-burgundy-dark'
            : 'bg-gradient-to-r from-burgundy to-burgundy-light text-cream'
        }`}
      >
        <Phone className="h-5 w-5" /> Programare
      </a>
      <a
        href={WA(t.mesaj)}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex min-h-[52px] items-center gap-2 rounded-full border px-6 text-sm font-semibold transition hover:-translate-y-0.5 ${
          dark ? 'border-cream/40 text-cream hover:bg-cream hover:text-burgundy' : 'border-gold/60 bg-white text-navy'
        }`}
      >
        <MessageCircle className="h-4 w-4 text-[#25D366]" /> WhatsApp
      </a>
    </div>
  );

  return (
    <div className="bg-cream">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* SUS: titlul și poza în arc */}
      <section className="relative overflow-hidden bg-[#1c0705] pb-16 pt-10 text-cream sm:pb-24 sm:pt-16">
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 50%, #EAC784 1px, transparent 1.5px), radial-gradient(circle at 0 0, #EAC784 1px, transparent 1.5px)',
            backgroundSize: '34px 34px, 34px 34px',
            backgroundPosition: '0 0, 17px 17px',
          }}
        />
        <div className="container relative grid max-w-6xl grid-cols-1 items-center gap-12 md:grid-cols-2 md:gap-16">
          <div className="order-2 -mt-4 md:order-1 md:mt-0">
            <Link
              href="/sfintele-taine"
              className="inline-flex items-center gap-2 font-ceremonial text-[11.5px] uppercase tracking-[0.2em] text-gold/90 hover:text-gold"
            >
              <ArrowLeft className="h-4 w-4" /> Sfintele Taine și slujbe
            </Link>
            <p className="mt-6 flex items-center gap-2.5 font-ceremonial text-[12px] uppercase tracking-[0.26em] text-gold">
              <Cruce className="h-5 w-4" /> {t.titlu}
            </p>
            <h1 className="mt-3 font-display text-[2.5rem] leading-[1.06] !text-cream sm:text-6xl">{p.titlu}</h1>
            <Brau dark className="mt-6 justify-start" />
            <p className="mt-6 text-[17px] leading-relaxed text-cream/85 sm:text-lg">{p.intro}</p>
            {butoane(true)}
          </div>
          <div className="order-1 pt-6 md:order-2 md:pt-0">
            {/* pe telefon poza e mai mică, ca titlul să se vadă din primul ecran */}
            <div className="mx-auto max-w-[250px] min-[400px]:max-w-[290px] md:max-w-none">
              <ArchImage
                src={t.img}
                alt={t.alt}
                detail={t.detail}
                detailAlt={t.detailAlt}
                dark
                ratio={t.ratio}
                flacari={t.flacari}
              />
            </div>
          </div>
        </div>
      </section>

      {/* CE ESTE */}
      <section className="relative bg-gradient-to-b from-cream to-cream-card/60 py-16 sm:py-24">
        <div className="container max-w-3xl text-center">
          <p className="font-ceremonial text-[11.5px] uppercase tracking-[0.24em] text-burgundy/80">Înțelesul Tainei</p>
          <TitluViu text={p.ceEste.titlu} className="mt-3 font-display text-3xl text-burgundy sm:text-5xl" />
          <Brau className="mt-5" />
          <FadeIn>
            <div className="mt-7 space-y-5 text-left text-[17px] leading-[1.8] text-ink-muted sm:text-center">
              {p.ceEste.paragrafe.map((x) => (
                <p key={x.slice(0, 24)}>{x}</p>
              ))}
            </div>
          </FadeIn>
          <FadeIn delay={0.1}>
            <figure className="relative mx-auto mt-12 max-w-2xl rounded-3xl border border-gold/50 bg-white px-6 py-9 shadow-[0_40px_80px_-55px_rgba(101,26,20,0.7)] sm:px-10">
              <span className="absolute left-1/2 top-0 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-b from-[#f5dca6] to-[#c9a361] text-burgundy-dark shadow-lg">
                <Cruce className="h-6 w-5" />
              </span>
              <blockquote className="font-serif text-[19px] italic leading-relaxed text-burgundy sm:text-2xl">
                „{p.citat.text}”
              </blockquote>
              <figcaption className="mt-4 font-ceremonial text-[12px] uppercase tracking-[0.22em] text-gold-dark">
                {p.citat.sursa}
              </figcaption>
            </figure>
          </FadeIn>
        </div>
      </section>

      {/* CUM DECURGE SLUJBA */}
      <section className="relative overflow-hidden bg-[#2a0b08] py-16 text-cream sm:py-24">
        <div className="container max-w-6xl">
          <div className="text-center">
            <p className="font-ceremonial text-[11.5px] uppercase tracking-[0.24em] text-gold">
              {p.pasiEyebrow || 'Pas cu pas'}
            </p>
            <TitluViu
              text={p.pasiTitlu || 'Cum decurge slujba'}
              className="mt-3 font-display text-3xl !text-cream sm:text-5xl"
            />
            <Brau dark className="mt-5" />
          </div>
          {p.pozaLata && (
            <FadeIn>
              <div className="mx-auto mt-10 max-w-4xl rounded-[28px] bg-gradient-to-b from-[#f5dca6] via-[#EAC784] to-[#b88a2e] p-[3px] shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9)]">
                <img
                  src={p.pozaLata.img}
                  alt={p.pozaLata.alt}
                  loading="lazy"
                  className="aspect-[16/9] w-full rounded-[25px] border-[5px] border-[#2a0b08] object-cover"
                />
              </div>
            </FadeIn>
          )}
          <ol className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {p.pasi.map((s, i) => (
              <FadeIn key={s.titlu} delay={(i % 3) * 0.08}>
                <li className="relative h-full overflow-hidden rounded-3xl border border-gold/30 bg-white/[0.05] p-6 backdrop-blur">
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -right-2 -top-5 font-display text-[110px] leading-none text-gold/10"
                  >
                    {NUMERE[i]}
                  </span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-b from-[#f5dca6] to-[#c9a361] font-display text-lg text-burgundy-dark">
                    {i + 1}
                  </span>
                  <h3 className="mt-4 font-display text-xl !text-cream">{s.titlu}</h3>
                  <p className="mt-2 text-[15.5px] leading-relaxed text-cream/80">{s.text}</p>
                </li>
              </FadeIn>
            ))}
          </ol>
        </div>
      </section>

      {/* A DOUA SECȚIUNE CU POZĂ */}
      <section className="relative overflow-hidden bg-gradient-to-b from-cream-card/60 to-cream py-16 sm:py-24">
        <div className="container grid max-w-6xl grid-cols-1 items-center gap-12 md:grid-cols-2 md:gap-16">
          <div>
            <ArchImage
              src={p.alDoilea.img}
              alt={p.alDoilea.alt}
              ratio={p.alDoilea.ratio}
              flacari={p.alDoilea.flacari}
            />
          </div>
          <div>
            <p className="flex items-center gap-2.5 font-ceremonial text-[11.5px] uppercase tracking-[0.24em] text-burgundy/80">
              <Cruce className="h-5 w-4" /> {p.alDoilea.eyebrow}
            </p>
            <TitluViu text={p.alDoilea.titlu} className="mt-3 font-display text-4xl text-burgundy sm:text-5xl" />
            <Brau className="mt-5 justify-start" />
            <FadeIn>
              <div className="mt-6 space-y-4 text-[16.5px] leading-[1.8] text-ink-muted">
                {p.alDoilea.paragrafe.map((x) => (
                  <p key={x.slice(0, 24)}>{x}</p>
                ))}
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* CE PREGĂTIȚI */}
      <section className="container max-w-4xl pb-16 sm:pb-24">
        <FadeIn>
          <div className="rounded-[32px] border border-gold/45 bg-white p-6 shadow-[0_40px_90px_-55px_rgba(101,26,20,0.7)] sm:p-10">
            <p className="text-center font-ceremonial text-[11.5px] uppercase tracking-[0.24em] text-burgundy/80">
              Pe scurt
            </p>
            <h2 className="mt-2 text-center font-display text-3xl text-burgundy sm:text-4xl">Ce pregătiți</h2>
            <Brau className="mt-4" />
            {t.cand && (
              <p className="mx-auto mt-6 flex max-w-md items-start justify-center gap-2 rounded-2xl bg-burgundy/5 px-4 py-3 text-[15px] font-semibold text-burgundy ring-1 ring-burgundy/15">
                <CalendarDays className="mt-0.5 h-4 w-4 shrink-0" /> {t.cand}
              </p>
            )}
            <div className="mt-7 grid grid-cols-1 gap-8 sm:grid-cols-2">
              {[
                { titlu: 'Acte necesare', icon: FileText, items: t.acte },
                { titlu: 'Ce aduceți', icon: ScrollText, items: t.aduceti },
              ]
                .filter((c) => c.items?.length)
                .map((c) => (
                  <div key={c.titlu}>
                    <p className="flex items-center gap-1.5 font-ceremonial text-[12px] uppercase tracking-[0.18em] text-burgundy">
                      <c.icon className="h-4 w-4" /> {c.titlu}
                    </p>
                    <ul className="mt-3 space-y-2.5 text-[15.5px] text-ink">
                      {c.items!.map((a) => (
                        <li key={a} className="flex gap-2.5">
                          <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rotate-45 bg-gold-dark" />
                          {a}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
            </div>
            <div className="flex justify-center">{butoane(false)}</div>
            <p className="mt-5 text-center text-[13px] italic text-ink-soft">
              Părintele vă spune la programare dacă mai e nevoie de ceva.
            </p>
          </div>
        </FadeIn>
      </section>

      {/* UN GÂND */}
      <section className="relative isolate overflow-hidden bg-[#1c0705] py-20 text-center text-cream sm:py-28">
        <img
          src={t.detail || t.img}
          alt=""
          aria-hidden
          loading="lazy"
          className="absolute inset-0 -z-20 h-full w-full object-cover opacity-40"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#1c0705] via-[#1c0705]/65 to-[#1c0705]" />
        <div className="container max-w-3xl">
          <Cruce className="mx-auto h-10 w-8 text-gold" />
          <TitluViu text={p.gand.titlu} className="mt-4 font-display text-3xl !text-cream sm:text-5xl" />
          <Brau dark className="mt-5" />
          <FadeIn>
            <p className="mt-6 font-serif text-[19px] italic leading-relaxed text-cream/95 sm:text-2xl">
              {p.gand.text}
            </p>
          </FadeIn>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={`tel:${TEL}`}
              className="inline-flex min-h-[54px] items-center gap-2 rounded-full bg-gradient-to-r from-[#EAC784] via-[#f5dca6] to-[#c9a361] px-7 font-ceremonial text-[13px] uppercase tracking-[0.16em] text-burgundy-dark shadow-lg"
            >
              <Phone className="h-5 w-5" /> {PAROH_TELEFON}
            </a>
          </div>
        </div>
      </section>

      <Faq items={p.intrebari} />

      {/* celelalte Taine */}
      <nav aria-label="Alte slujbe" className="border-t border-gold/30 bg-gradient-to-b from-cream-card to-cream py-10">
        <p className="text-center font-ceremonial text-[11.5px] uppercase tracking-[0.24em] text-burgundy/80">
          Și celelalte Sfinte Taine și slujbe
        </p>
        <div className="container mt-5 flex max-w-6xl gap-3 overflow-x-auto pb-2 [scrollbar-width:none] sm:justify-center [&::-webkit-scrollbar]:hidden">
          {altele.map((x) => (
            <Link
              key={x.id}
              href={PAGINI_TAINE[x.id] ? `/sfintele-taine/${x.id}` : `/sfintele-taine#${x.id}`}
              className="group flex w-[86px] shrink-0 flex-col items-center gap-2 text-center sm:w-[104px]"
            >
              <span className="block h-[70px] w-[70px] rounded-full bg-gradient-to-b from-[#f5dca6] to-[#b88a2e] p-[2.5px] shadow-md transition group-hover:scale-105 sm:h-[84px] sm:w-[84px]">
                <img
                  src={x.img}
                  alt=""
                  loading="lazy"
                  className="h-full w-full rounded-full border-2 border-cream object-cover"
                />
              </span>
              <span className="font-ceremonial text-[10.5px] uppercase leading-tight tracking-[0.08em] text-burgundy sm:text-[11.5px]">
                {x.titlu
                  .replace('Sfântul ', '')
                  .replace('Taina ', '')
                  .replace('Slujba ', '')
                  .replace(' și Împărtășania', '')
                  .replace(' și pomeniri', '')
                  .replace(' și binecuvântări', '')}
              </span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}

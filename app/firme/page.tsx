import type { Metadata } from 'next';
import Link from 'next/link';
import {
  FileSignature,
  Search,
  PenLine,
  Send,
  Landmark,
  ClipboardCheck,
  ShieldCheck,
  Phone,
  Mail,
  Building2,
  Church,
  Hammer,
  ArrowDown,
} from 'lucide-react';
import { FadeIn } from '@/components/magicui/fade-in';
import { SectionEyebrow } from '@/components/site/section-eyebrow';
import { CopyButton } from '@/components/site/copy-button';
import { Faq } from '@/components/site/faq';
import { ContractForm } from '@/components/firme/contract-form';
import { FiscalCalculator } from '@/components/firme/fiscal-calculator';
import { Brau } from '@/components/site/brau';
import { SITE_URL } from '@/lib/site';
import { EmailLink } from '@/components/site/email-link';
import { PAROHIE_EMAIL } from '@/lib/firme';

export const metadata: Metadata = {
  title: 'Pentru firme: ctitor din impozitul pe profit — contract de sponsorizare',
  description:
    'Firmele pot sprijini zidirea Bisericii „Sfânta Cuvioasă Teodora de la Sihla” din Botoșani prin sponsorizare scăzută din impozitul pe profit. Contract completat automat cu datele de la ANAF, gata de semnat.',
  alternates: { canonical: `${SITE_URL}/firme` },
  openGraph: {
    title: 'Deveniți ctitor din impozitul pe profit',
    description: 'Contract de sponsorizare completat automat de la ANAF — semnați, ștampilați, trimiteți.',
    images: [`${SITE_URL}/firme/render-biserica.jpg`],
  },
};

const IBAN = 'RO13CECEB00030RON2913441';
const P = '/firme';

const STEPS = [
  {
    icon: Search,
    t: 'Scrieți CUI-ul',
    d: 'Datele firmei vin automat de la ANAF. Adăugați doar administratorul și suma.',
  },
  {
    icon: FileSignature,
    t: 'Descărcați contractul',
    d: 'Primiți contractul parohiei, gata completat, în PDF și pe e-mail.',
  },
  {
    icon: PenLine,
    t: 'Semnați și ștampilați',
    d: 'Îl trimiteți înapoi: îl încărcați pe site, pe WhatsApp sau pe e-mail.',
  },
  { icon: Landmark, t: 'Virați suma', d: 'În contul parohiei de la CEC Bank. Contabilul depune formularele la ANAF.' },
];

const GALLERY = [
  {
    src: `${P}/render-biserica.jpg`,
    alt: 'Proiectul Bisericii „Sfânta Cuvioasă Teodora de la Sihla” — randare',
    span: 'sm:col-span-2 sm:row-span-2',
  },
  { src: `${P}/render-turla.jpg`, alt: 'Turla bisericii — detaliu din proiect', span: '' },
  { src: `${P}/render-paraclis.jpg`, alt: 'Biserica și paraclisul — randare', span: '' },
  { src: `${P}/render-aerian.jpg`, alt: 'Vedere aeriană a ansamblului bisericii', span: 'sm:col-span-2' },
];

const SANTIER = [
  { src: `${P}/santier-armaturi.jpg`, t: 'Armăturile fundației' },
  { src: `${P}/santier-turnare.jpg`, t: 'Turnarea betonului' },
  { src: `${P}/santier-beton.jpg`, t: 'Fundația prinde formă' },
  { src: `${P}/santier-echipa.jpg`, t: 'Echipa pe șantier' },
];

const FAQ = [
  {
    q: 'Cât poate scădea firma din impozitul pe profit?',
    a: 'O firmă plătitoare de impozit pe profit scade sponsorizarea direct din impozit, cel mult cea mai mică valoare dintre 0,75% din cifra de afaceri și 20% din impozitul pe profit (Codul fiscal, art. 25 alin. 4 lit. i). Contabilul firmei confirmă suma exactă.',
  },
  {
    q: 'Microîntreprinderile pot sponsoriza?',
    a: 'Da, pot sponsoriza, dar din 2026 microîntreprinderile nu mai scad sponsorizarea din impozit — suma rămâne un dar al firmei.',
  },
  {
    q: 'De unde iau datele firmei în contract?',
    a: 'Scrieți CUI-ul și datele (denumire, adresă, nr. Registrul Comerțului, cod fiscal) vin automat de la ANAF. Administratorul nu apare la ANAF, așa că îl completați dumneavoastră.',
  },
  {
    q: 'Cum trimit contractul semnat?',
    a: 'După ce îl semnați și îl ștampilați, îl puteți încărca direct pe pagina contractului dumneavoastră (PDF sau poză), sau îl trimiteți pe WhatsApp la 0754 857 903 ori pe e-mail la parohiasfantateodora@gmail.com.',
  },
  {
    q: 'Pe ce se folosesc banii?',
    a: 'Toate fondurile strânse prin această campanie sunt folosite pentru achiziționarea cărămizilor pentru zidurile bisericii — aproximativ 100.000 de cărămizi pline, la 2,90 lei bucata.',
  },
  {
    q: 'Primesc documente justificative?',
    a: 'Da. Prin contract, parohia prezintă sponsorului un raport de activitate și/sau documente justificative în termen de 30 de zile de la utilizarea sumei.',
  },
];

export default function FirmePage() {
  return (
    <div className="overflow-x-clip">
      {/* ── HERO cu randarea bisericii ─────────────────────────────────────── */}
      <section className="relative isolate min-h-[88vh] overflow-hidden bg-[#1f0906] text-cream">
        <video
          className="absolute inset-0 -z-20 h-full w-full object-cover"
          src={`${P}/randare-fundal.mp4`}
          poster={`${P}/render-biserica.jpg`}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#1f0906]/75 via-[#2c0a07]/55 to-[#1f0906]/95" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(234,199,132,0.18),transparent_60%)]" />
        <div className="container relative flex min-h-[88vh] flex-col justify-center py-24">
          <FadeIn>
            <p className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-black/25 px-4 py-1.5 font-ceremonial text-[11px] uppercase tracking-[0.22em] text-gold backdrop-blur">
              <Building2 className="h-3.5 w-3.5" /> Pentru firme și antreprenori
            </p>
          </FadeIn>
          <FadeIn delay={0.08}>
            <h1 className="mt-6 max-w-4xl font-display text-[clamp(2.4rem,6vw,4.6rem)] leading-[1.02] tracking-tight !text-cream drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]">
              Deveniți ctitor <em className="italic text-gold">din impozitul pe profit</em>
            </h1>
          </FadeIn>
          <FadeIn delay={0.16}>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-cream/85 sm:text-xl">
              Parohia „Sfânta Cuvioasă Teodora de la Sihla” din Botoșani ridică biserica și paraclisul ocrotit de
              Sfinții Paisie și Cleopa. O parte din impozitul firmei dumneavoastră poate deveni cărămidă în zidurile ei.
            </p>
          </FadeIn>
          <FadeIn delay={0.24}>
            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href="#contract"
                className="inline-flex min-h-[56px] items-center gap-2.5 rounded-full bg-gradient-to-r from-[#EAC784] via-[#f5dca6] to-[#c9a361] px-8 font-ceremonial text-[13px] uppercase tracking-[0.18em] text-burgundy-dark shadow-[0_18px_40px_-12px_rgba(234,199,132,0.6)] transition hover:-translate-y-0.5"
              >
                <FileSignature className="h-5 w-5" /> Contractul, în 2 minute
              </a>
              <a
                href="#proiect"
                className="inline-flex min-h-[56px] items-center gap-2 rounded-full border border-cream/40 px-7 font-ceremonial text-[13px] uppercase tracking-[0.18em] text-cream transition hover:bg-cream hover:text-burgundy"
              >
                Vezi proiectul
              </a>
            </div>
          </FadeIn>
          <FadeIn delay={0.32}>
            <ul className="mt-10 grid max-w-3xl grid-cols-1 gap-3 text-sm text-cream/85 sm:grid-cols-3">
              {[
                'Date completate automat de la ANAF',
                'Semnați, ștampilați, trimiteți',
                'Pomenire la Sfântul Altar',
              ].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-gold" /> {t}
                </li>
              ))}
            </ul>
          </FadeIn>
          <a
            href="#cum"
            aria-label="Mai jos"
            className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 text-cream/60 sm:block"
          >
            <ArrowDown className="h-6 w-6 animate-bounce" />
          </a>
        </div>
      </section>

      {/* ── CIFRE (din anunțul parohiei) ──────────────────────────────────── */}
      <section className="relative z-10 -mt-12">
        <div className="container">
          <div className="mx-auto grid max-w-5xl grid-cols-2 overflow-hidden rounded-3xl border border-gold/40 bg-white shadow-[0_30px_70px_-35px_rgba(101,26,20,0.5)] md:grid-cols-4">
            {[
              { v: '100.000', l: 'cărămizi pline pentru ziduri' },
              { v: '2,90 lei', l: 'prețul unei cărămizi' },
              { v: '1.392 lei', l: 'un palet de 480 de cărămizi' },
              { v: '290.000 lei', l: 'necesarul pentru zidărie' },
            ].map((s, i) => (
              <div
                key={s.l}
                className={`p-5 text-center sm:p-6 ${i % 2 ? '' : 'border-r'} ${i < 2 ? 'border-b md:border-b-0' : ''} md:border-r border-gold/25 last:border-r-0`}
              >
                <p className="font-display text-2xl text-burgundy sm:text-3xl">{s.v}</p>
                <p className="mt-1 text-[12.5px] text-ink-muted">{s.l}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-center text-[12px] text-ink-soft">
            Cu ajutorul Domnului, ne dorim ca până la sfârșitul anului să ajungem la cota zero, iar din primăvară să
            începem zidăria.
          </p>
        </div>
      </section>

      {/* ── CUM FUNCȚIONEAZĂ ───────────────────────────────────────────────── */}
      <section id="cum" className="container scroll-mt-24 py-20 sm:py-24">
        <FadeIn>
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <SectionEyebrow align="center">Simplu, în patru pași</SectionEyebrow>
            <h2 className="font-display text-3xl text-burgundy sm:text-4xl">Cum devine firma ctitor</h2>
            <Brau className="mt-5" />
          </div>
        </FadeIn>
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s, i) => (
            <FadeIn key={s.t} delay={0.06 * i}>
              <div className="group relative h-full rounded-3xl border border-gold/35 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
                <span className="absolute right-5 top-4 font-display text-5xl text-gold/25">{i + 1}</span>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-burgundy to-burgundy-light text-cream shadow-lg">
                  <s.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-5 font-display text-xl text-navy">{s.t}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-ink-muted">{s.d}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* ── FISCAL: explicație + calculator ───────────────────────────────── */}
      <section className="bg-gradient-to-b from-cream-card/60 to-cream py-20 sm:py-24">
        <div className="container grid max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <FadeIn>
            <div>
              <SectionEyebrow>Nu e o cheltuială în plus</SectionEyebrow>
              <h2 className="font-display text-3xl text-burgundy sm:text-4xl">
                O parte din impozit devine <em className="italic">dar pentru Dumnezeu</em>
              </h2>
              <p className="mt-5 text-[16px] leading-relaxed text-ink-muted">
                Legislația fiscală permite firmelor plătitoare de impozit pe profit să scadă sponsorizarea direct din
                impozit. În limitele facilităților fiscale, sprijinul nu este o cheltuială suplimentară, ci o
                redirecționare: o parte din impozitul datorat statului se transformă în cărămidă pentru biserică.
              </p>
              <ul className="mt-6 space-y-3 text-[15px] text-ink">
                {[
                  'Se scade cea mai mică dintre: 0,75% din cifra de afaceri și 20% din impozitul pe profit.',
                  'Contractul de sponsorizare + viramentul bancar sunt documentele de bază.',
                  'Contabilul firmei depune formularele la ANAF, potrivit legislației în vigoare.',
                ].map((t) => (
                  <li key={t} className="flex gap-3">
                    <ClipboardCheck className="mt-0.5 h-5 w-5 shrink-0 text-burgundy" /> {t}
                  </li>
                ))}
              </ul>
            </div>
          </FadeIn>
          <FadeIn delay={0.1}>
            <FiscalCalculator />
          </FadeIn>
        </div>
      </section>

      {/* ── PROIECTUL ─────────────────────────────────────────────────────── */}
      <section id="proiect" className="container scroll-mt-24 py-20 sm:py-24">
        <FadeIn>
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <SectionEyebrow align="center">Ce zidim împreună</SectionEyebrow>
            <h2 className="font-display text-3xl text-burgundy sm:text-4xl">Biserica și paraclisul, în proiect</h2>
            <Brau className="my-5" />
            <p className="mt-3 text-ink-muted">
              Biserica cu hramul „Sfânta Cuvioasă Teodora de la Sihla” și Paraclisul ocrotit de Sfinții Cuvioși Paisie
              și Cleopa de la Sihăstria.
            </p>
          </div>
        </FadeIn>
        <div className="mx-auto grid max-w-6xl auto-rows-[200px] grid-cols-1 gap-3 sm:auto-rows-[220px] sm:grid-cols-4">
          {GALLERY.map((g) => (
            <FadeIn key={g.src} className={g.span}>
              <figure className="group relative h-full overflow-hidden rounded-3xl border border-gold/30 bg-cream-card">
                <img
                  src={g.src}
                  alt={g.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
              </figure>
            </FadeIn>
          ))}
        </div>

        <div className="mx-auto mt-12 grid max-w-6xl grid-cols-1 items-center gap-8 lg:grid-cols-[1.5fr_1fr]">
          <FadeIn>
            <div className="overflow-hidden rounded-3xl border border-gold/40 bg-black shadow-[0_40px_90px_-40px_rgba(101,26,20,0.8)]">
              <video
                src="/santier/reel-proiect.mp4"
                poster={`${P}/render-paraclis.jpg`}
                controls
                playsInline
                preload="none"
                className="aspect-video w-full"
              >
                Filmul proiectului bisericii.
              </video>
            </div>
          </FadeIn>
          <FadeIn delay={0.1}>
            <div className="rounded-3xl border border-gold/35 bg-white p-5">
              <img
                src={`${P}/autorizatie-construire.jpg`}
                alt="Autorizația de construire a bisericii"
                loading="lazy"
                className="w-full rounded-2xl border border-gold/20"
              />
              <p className="mt-3 flex items-center gap-2 font-display text-lg text-navy">
                <Church className="h-5 w-5 text-burgundy" /> Autorizație de construire emisă
              </p>
              <p className="text-[13.5px] text-ink-muted">
                Lăcaș de cult, paraclis, anexe și împrejmuire teren — lucrare autorizată.
              </p>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── ȘANTIERUL ─────────────────────────────────────────────────────── */}
      <section className="bg-[#1f0906] py-20 text-cream sm:py-24">
        <div className="container max-w-6xl">
          <Brau dark className="mb-12" />
          <FadeIn>
            <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-ceremonial text-[11px] uppercase tracking-[0.22em] text-gold">Lucrarea a început</p>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl !text-cream">De pe șantier, la temelie</h2>
              </div>
              <p className="max-w-md text-cream/75">
                Fundația se toarnă acum. Din primăvară încep zidurile — iar pentru ele avem nevoie de cărămidă.
              </p>
            </div>
          </FadeIn>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {SANTIER.map((s, i) => (
              <FadeIn key={s.src} delay={0.05 * i}>
                <figure className="group relative aspect-[4/5] overflow-hidden rounded-3xl">
                  <img
                    src={s.src}
                    alt={s.t}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 text-sm">
                    <Hammer className="mb-1 h-4 w-4 text-gold" />
                    {s.t}
                  </figcaption>
                </figure>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── FORMULARUL ────────────────────────────────────────────────────── */}
      <section id="contract" className="container scroll-mt-24 py-20 sm:py-24">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 lg:grid-cols-[1fr_1.35fr]">
          <FadeIn>
            <div className="lg:sticky lg:top-32">
              <SectionEyebrow>Contractul de sponsorizare</SectionEyebrow>
              <h2 className="font-display text-3xl text-burgundy sm:text-4xl">Completat automat, gata de semnat</h2>
              <Brau className="mt-5 justify-start" />
              <p className="mt-4 text-[16px] leading-relaxed text-ink-muted">
                Contractul este cel al parohiei, cu datele firmei completate. Îl primiți imediat în PDF și pe e-mail, cu
                un link personal unde îl puteți încărca după ce îl semnați și îl ștampilați.
              </p>
              <img
                src={`${P}/contract-model.jpg`}
                alt="Modelul contractului de sponsorizare al parohiei"
                className="mt-6 w-full max-w-sm rotate-[-2deg] rounded-xl border border-gold/40 shadow-[0_30px_60px_-30px_rgba(101,26,20,0.6)]"
                loading="lazy"
              />
              <div className="mt-5 flex flex-wrap gap-2 text-sm">
                <span className="self-center text-ink-muted">Sau contractul gol:</span>
                <a
                  href="/firme/contract.pdf"
                  className="rounded-full border border-gold/50 bg-white px-4 py-1.5 font-semibold text-navy hover:bg-cream-card"
                >
                  PDF — de completat de mână
                </a>
                <a
                  href="/firme/contract.docx"
                  className="rounded-full border border-gold/50 bg-white px-4 py-1.5 font-semibold text-navy hover:bg-cream-card"
                >
                  Word — de completat la calculator
                </a>
              </div>
              <div className="mt-6 rounded-2xl border border-gold/35 bg-cream-card/60 p-4">
                <p className="text-[11px] uppercase tracking-[0.16em] text-ink-soft">IBAN · CEC Bank</p>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <p className="break-all font-mono text-[15px] text-navy">{IBAN}</p>
                  <CopyButton value={IBAN} label="Copiază" />
                </div>
                <p className="mt-1 text-[12.5px] text-ink-muted">
                  Parohia „Sfânta Cuvioasă Teodora de la Sihla” – Botoșani
                </p>
              </div>
            </div>
          </FadeIn>
          <FadeIn delay={0.08}>
            <ContractForm />
          </FadeIn>
        </div>
      </section>

      <Faq items={FAQ} title="Întrebări de la firme" eyebrow="Bine de știut" />

      {/* ── CONTACT ───────────────────────────────────────────────────────── */}
      <section className="container pb-20">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-4 rounded-3xl border border-gold/40 bg-gradient-to-br from-cream-card via-white to-cream-card p-7 text-center sm:p-9">
          <p className="font-display text-2xl text-navy">Pentru lămuriri și îndrumări</p>
          <p className="text-ink-muted">al dumneavoastră împreună-rugător, Pr. Paroh Ailenei Cătălin</p>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              href="tel:+40754857903"
              className="inline-flex items-center gap-2 rounded-full bg-burgundy px-5 py-2.5 text-sm font-semibold text-cream"
            >
              <Phone className="h-4 w-4" /> 0754 857 903
            </a>
            <a
              href="https://wa.me/40754857903"
              className="inline-flex items-center gap-2 rounded-full border border-gold/50 px-5 py-2.5 text-sm font-semibold text-navy"
            >
              <Send className="h-4 w-4" /> WhatsApp
            </a>
            <EmailLink
              address={PAROHIE_EMAIL}
              className="inline-flex items-center gap-2 rounded-full border border-gold/50 px-5 py-2.5 text-sm font-semibold text-navy"
            >
              <Mail className="h-4 w-4" /> E-mail
            </EmailLink>
          </div>
          <Link
            href="/donations/strangere-de-fonduri-pentru-construirea-bisericii"
            className="text-sm text-burgundy underline underline-offset-4"
          >
            Donați ca persoană fizică →
          </Link>
        </div>
      </section>
    </div>
  );
}

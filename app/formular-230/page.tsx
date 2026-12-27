import Link from 'next/link';
import { Download } from 'lucide-react';
import { Hero } from '@/components/site/hero';
import { EmailLink } from '@/components/site/email-link';
import { absoluteUrl, pageMetadata } from '@/lib/site';

const PDF = '/formular-230.pdf';
const OG = '/og/formular-230.jpg';
const DESCRIERE =
  'Formularul 230 pe anul 2026, deja completat cu datele parohiei. Descărcați-l, completați-vă datele, semnați și redirecționați 3,5% din impozit pentru zidirea bisericii.';

const baza = pageMetadata({ title: 'Formularul 230 pe anul 2026', path: '/formular-230', description: DESCRIERE });

export const metadata = {
  ...baza,
  openGraph: {
    ...baza.openGraph,
    images: [{ url: absoluteUrl(OG), width: 1200, height: 630, alt: 'Formularul 230 pe anul 2026, precompletat' }],
  },
  twitter: { ...baza.twitter, images: [absoluteUrl(OG)] },
};

export default function Formular230Page() {
  return (
    <>
      <Hero
        title="Formularul 230 pe anul 2026"
        subtitle="Redirecționați 3,5% din impozit pentru zidirea bisericii. Nu vă costă nimic."
        breadcrumb={[{ label: 'Acasă', href: '/' }, { label: 'Formularul 230' }]}
      />

      <section className="container py-10 sm:py-14 max-w-3xl text-center">
        <img
          src="/formular-230-2026.jpg"
          alt="Formularul 230 pe anul 2026, precompletat cu datele parohiei"
          className="mx-auto mb-8 w-full max-w-[340px] rounded-lg shadow-lg"
        />
        <a
          href={PDF}
          download="Formular-230-2026-Parohia-Sf-Teodora-de-la-Sihla.pdf"
          className="inline-flex items-center gap-2 rounded-full bg-burgundy px-8 py-4 text-lg font-semibold text-white shadow-lg transition hover:bg-burgundy-dark"
        >
          <Download className="h-5 w-5" />
          Descarcă formularul (PDF)
        </a>
        <p className="mt-3 text-sm text-ink-soft">
          Datele parohiei (CIF 48801453, IBAN și 3,5%) sunt deja completate.{' '}
          <a href={PDF} target="_blank" rel="noopener noreferrer" className="text-burgundy underline">
            Deschide în browser
          </a>
        </p>

        <ol className="mx-auto mt-10 max-w-xl space-y-3 text-left text-[17px] leading-relaxed text-ink-muted">
          <li>1. Descărcați și tipăriți formularul (sau completați-l pe telefon/calculator).</li>
          <li>2. Scrieți numele, CNP-ul și adresa dumneavoastră la punctul I.</li>
          <li>3. Semnați jos, la „Semnătură contribuabil”.</li>
          <li>
            4. Trimiteți o poză clară cu el pe WhatsApp la părintele, la{' '}
            <a href="https://wa.me/40754857903" className="text-burgundy underline">
              0754 857 903
            </a>
            , pe e-mail la{' '}
            <EmailLink address="contact@parohiasfteodoradelasihla.ro" className="text-burgundy underline" /> sau dați-l
            personal la biserică.
          </li>
        </ol>

        <p className="mt-10 text-sm text-ink-soft">
          Mai multe detalii și depunerea online prin ANAF:{' '}
          <Link href="/redirectioneaza-3-5" className="text-burgundy underline">
            Redirecționează 3,5%
          </Link>
        </p>
      </section>
    </>
  );
}

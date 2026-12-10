import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { Download, MessageCircle, Mail, CheckCircle2, Landmark, ClipboardCheck, PenLine, FileText } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { CopyButton } from '@/components/site/copy-button';
import { SignedUpload } from '@/components/firme/signed-upload';
import { AutoDownload } from '@/components/firme/auto-download';
import { whatsappLink, mailtoLink, STATUS_LABEL, PAROH_TELEFON, PAROHIE_EMAIL } from '@/lib/firme';
import { formatData } from '@/lib/contract-sponsorizare-pdf';
import { EmailLink } from '@/components/site/email-link';
import { protectEmails } from '@/lib/protect-emails';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Contractul de sponsorizare al firmei',
  robots: { index: false, follow: false },
};

const IBAN = 'RO13CECEB00030RON2913441';

export default async function ContractFirmaPage(props: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ nou?: string }>;
}) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const c = await prisma.sponsorshipContract.findUnique({
    where: { token: params.token },
    include: { signedFile: { select: { id: true } } },
  });
  if (!c || c.status === 'anulat') notFound();
  const signed = !!c.signedFile || c.status === 'semnat' || c.status === 'platit';
  const pdfUrl = `/api/firme/contract/${c.token}/pdf`;

  const stepsDone = [true, signed, c.status === 'platit'];

  return (
    <div className="bg-gradient-to-b from-cream-card/50 to-cream">
      <div className="container max-w-4xl py-14 sm:py-20">
        {searchParams.nou && <AutoDownload url={pdfUrl} id={c.token} />}
        {searchParams.nou && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            <p className="text-sm">
              Contractul cu datele firmei s-a descărcat automat și a fost trimis și pe e-mail la{' '}
              <strong>{c.email}</strong>. Păstrați această pagină — linkul este personal.
            </p>
          </div>
        )}

        <div className="overflow-hidden rounded-3xl border border-gold/40 bg-white shadow-[0_40px_90px_-50px_rgba(101,26,20,0.6)]">
          <div className="bg-gradient-to-br from-burgundy-dark via-burgundy to-[#4a1620] p-6 text-cream sm:p-8">
            <p className="font-ceremonial text-[11px] uppercase tracking-[0.22em] text-gold">
              Contract de sponsorizare
            </p>
            <h1 className="mt-2 font-display text-3xl leading-tight sm:text-4xl !text-cream">
              Nr. {c.nr} <span className="text-cream/70">din {formatData(c.createdAt)}</span>
            </h1>
            <p className="mt-2 text-cream/85">
              {c.denumire} · <strong>{c.suma.toLocaleString('ro-RO')} lei</strong> ·{' '}
              {Math.floor(c.suma / 2.9).toLocaleString('ro-RO')} cărămizi
            </p>
            <span className="mt-4 inline-flex rounded-full bg-white/15 px-3 py-1 text-[12px] ring-1 ring-white/25">
              Status: {STATUS_LABEL[c.status] || c.status}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 md:grid-cols-2">
            {/* Pasul 1 */}
            <div>
              <p className="flex items-center gap-2 font-display text-xl text-navy">
                <FileText className="h-5 w-5 text-burgundy" /> 1. Descărcați contractul
              </p>
              <p className="mt-1 text-[14px] text-ink-muted">Tipăriți-l în două exemplare, semnați și ștampilați.</p>
              <a
                href={pdfUrl}
                className="mt-4 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-burgundy to-burgundy-light px-6 text-sm font-semibold text-cream shadow-lg transition hover:brightness-110"
              >
                <Download className="h-5 w-5" /> Descarcă contractul (PDF)
              </a>
              <a
                href={`/api/firme/contract/${c.token}/docx`}
                className="mt-2.5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-gold/50 bg-white px-6 text-sm font-semibold text-navy transition hover:bg-cream-card"
              >
                <FileText className="h-4 w-4" /> Descarcă în Word (de modificat)
              </a>

              <p className="mt-8 flex items-center gap-2 font-display text-xl text-navy">
                <Landmark className="h-5 w-5 text-burgundy" /> Virați suma
              </p>
              <div className="mt-2 rounded-2xl border border-gold/35 bg-cream-card/60 p-4">
                <p className="text-[11px] uppercase tracking-[0.16em] text-ink-soft">IBAN · CEC Bank</p>
                <div className="mt-1 flex flex-wrap items-center gap-3">
                  <p className="break-all font-mono text-[15px] text-navy">{IBAN}</p>
                  <CopyButton value={IBAN} label="Copiază" />
                </div>
                <p className="mt-1 text-[12.5px] text-ink-muted">
                  Parohia „Sfânta Cuvioasă Teodora de la Sihla” – Botoșani · Detalii plată: „Sponsorizare contract nr.{' '}
                  {c.nr}”
                </p>
              </div>
              <p className="mt-3 flex items-start gap-2 text-[13px] text-ink-muted">
                <ClipboardCheck className="mt-0.5 h-4 w-4 shrink-0 text-burgundy" /> Contabilul firmei depune
                formularele la ANAF, potrivit legislației în vigoare.
              </p>
            </div>

            {/* Pasul 2 */}
            <div>
              <p className="flex items-center gap-2 font-display text-xl text-navy">
                <PenLine className="h-5 w-5 text-burgundy" /> 2. Trimiteți-l semnat
              </p>
              <p className="mt-1 text-[14px] text-ink-muted">Alegeți cum vă e mai ușor:</p>
              <div className="mt-4">
                <SignedUpload token={c.token} already={signed} />
              </div>
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <a
                  href={whatsappLink(c)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 text-sm font-semibold text-white shadow"
                >
                  <MessageCircle className="h-5 w-5" /> Pe WhatsApp
                </a>
                <EmailLink
                  address={PAROHIE_EMAIL}
                  href={mailtoLink(c)}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-gold/50 px-4 text-sm font-semibold text-navy"
                >
                  <Mail className="h-5 w-5" /> Pe e-mail
                </EmailLink>
              </div>
              <p className="mt-2 text-center text-[12px] text-ink-soft">
                WhatsApp {PAROH_TELEFON} · {protectEmails(PAROHIE_EMAIL)} — atașați fișierul semnat.
              </p>
            </div>
          </div>

          {/* progres */}
          <div className="border-t border-gold/25 bg-cream/60 px-6 py-5 sm:px-8">
            <ol className="flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:gap-6">
              {['Contract generat', 'Contract semnat primit', 'Sponsorizare primită'].map((t, i) => (
                <li
                  key={t}
                  className={`flex items-center gap-2 ${stepsDone[i] ? 'text-emerald-700' : 'text-ink-soft'}`}
                >
                  <CheckCircle2 className={`h-5 w-5 ${stepsDone[i] ? '' : 'opacity-30'}`} /> {t}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <p className="mt-8 text-center text-[14px] italic text-ink-muted">
          „Fiecare cărămidă dăruită va purta în ea credința, dragostea și jertfa celui care a oferit-o.” — numele
          ctitorilor sunt pomenite la Sfântul Altar.
        </p>
        <p className="mt-4 text-center">
          <Link href="/firme" className="text-sm text-burgundy underline underline-offset-4">
            ← Înapoi la pagina pentru firme
          </Link>
        </p>
      </div>
    </div>
  );
}

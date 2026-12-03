import Link from 'next/link';
import { Building2, FileSignature, ShieldCheck } from 'lucide-react';
import { Brau } from './brau';

/**
 * Bandă „Pentru firme” — trimite spre /firme (contract de sponsorizare din
 * impozitul pe profit, completat automat de la ANAF). Folosită pe prima
 * pagină, pe Campanii și la finalul articolelor.
 */
export function FirmeBanner({ compact = false }: { compact?: boolean }) {
  return (
    <section className={compact ? 'container py-10' : 'container py-12 sm:py-16'}>
      <div className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl border border-gold/40 bg-[#2a0b08] text-cream shadow-[0_40px_90px_-45px_rgba(101,26,20,0.9)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/firme/render-biserica.jpg"
          alt=""
          aria-hidden
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#2a0b08] via-[#2a0b08]/85 to-[#2a0b08]/40" />
        <div className="relative grid grid-cols-1 gap-6 p-6 sm:p-10 md:grid-cols-[1.4fr_1fr] md:items-center">
          <div>
            <p className="inline-flex items-center gap-2 font-ceremonial text-[11px] uppercase tracking-[0.22em] text-gold">
              <Building2 className="h-4 w-4" /> Pentru firme
            </p>
            <h2 className="mt-3 font-display text-3xl leading-tight !text-cream sm:text-4xl">
              Deveniți ctitor <em className="italic text-gold">din impozitul pe profit</em>
            </h2>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-cream/80">
              O parte din impozitul firmei poate deveni cărămidă în zidurile bisericii. Scrieți CUI-ul — datele vin de la ANAF,
              iar contractul de sponsorizare se descarcă gata completat.
            </p>
            <Brau dark className="mt-5 justify-start" />
          </div>
          <div className="flex flex-col gap-3">
            <Link
              href="/firme#contract"
              className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EAC784] via-[#f5dca6] to-[#c9a361] px-6 font-ceremonial text-[13px] uppercase tracking-[0.16em] text-burgundy-dark shadow-lg transition hover:-translate-y-0.5"
            >
              <FileSignature className="h-5 w-5" /> Contractul, în 2 minute
            </Link>
            <Link
              href="/firme"
              className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-cream/40 px-6 font-ceremonial text-[12px] uppercase tracking-[0.16em] text-cream transition hover:bg-cream hover:text-burgundy"
            >
              Cum funcționează
            </Link>
            <p className="flex items-center justify-center gap-1.5 text-[12px] text-cream/70">
              <ShieldCheck className="h-4 w-4 text-gold" /> PDF și Word · semnat și trimis online
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

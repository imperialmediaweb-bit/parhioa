'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CONSENT_EVENT, readConsent, writeConsent } from '@/lib/consent';

/** Bottom banner asking for consent to marketing cookies (Meta Pixel). */
export function CookieConsent() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const sync = () => setOpen(readConsent() === null);
    sync();
    window.addEventListener(CONSENT_EVENT, sync);
    return () => window.removeEventListener(CONSENT_EVENT, sync);
  }, []);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Preferințe cookie-uri"
      className="fixed inset-x-0 bottom-0 z-[60] p-3 sm:p-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-3 rounded-2xl border border-gold/40 bg-cream-card p-4 text-sm text-ink shadow-xl sm:flex-row sm:items-center sm:gap-5">
        <p className="leading-relaxed">
          Folosim cookie-uri Facebook doar ca să vedem dacă anunțurile parohiei ajung la oameni. Site-ul funcționează la
          fel și fără ele.{' '}
          <Link href="/politica-de-confidentialitate" className="underline text-burgundy">
            Detalii
          </Link>
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => writeConsent('denied')}
            className="min-h-[44px] flex-1 rounded-full border border-navy/30 px-5 font-semibold text-navy hover:bg-cream-deep sm:flex-none"
          >
            Refuz
          </button>
          <button
            type="button"
            onClick={() => writeConsent('granted')}
            className="min-h-[44px] flex-1 rounded-full bg-navy px-5 font-semibold text-cream hover:bg-navy/90 sm:flex-none"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}

/** Footer link that lets visitors change their earlier choice. */
export function CookieSettingsLink({ className }: { className?: string }) {
  return (
    <button type="button" onClick={() => writeConsent(null)} className={className}>
      Preferințe cookie-uri
    </button>
  );
}

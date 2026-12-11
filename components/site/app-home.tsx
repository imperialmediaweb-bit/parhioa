'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart, ScrollText, CalendarDays, Newspaper, Phone, MapPin, Bell, BellRing } from 'lucide-react';
import { stareNotificari, pornesteNotificari, TEXT_NOTIFICARI_BLOCATE, type StareNotificari } from '@/lib/push-client';
import { nextService, catMaiEste, LOC_SLUJBE, type NextService, type Special } from '@/lib/program-slujbe';

type Anunt = { title: string; slug: string } | null;

/** True doar când site-ul e deschis din aplicația instalată (ecran întreg). */
function isApp(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true ||
    new URLSearchParams(window.location.search).get('source') === 'pwa'
  );
}

function platform(): string {
  const ua = navigator.userAgent || '';
  if (/android/i.test(ua)) return 'android';
  if (/iphone|ipad|ipod/i.test(ua)) return 'ios';
  return 'desktop';
}

/** Numără deschiderea aplicației (anonim: un cod aleator păstrat pe telefon). */
function ping() {
  try {
    let id = localStorage.getItem('app-device-id');
    if (!id) {
      id = crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      localStorage.setItem('app-device-id', id!);
    }
    const today = new Date().toDateString();
    if (sessionStorage.getItem('app-pinged') === today) return;
    sessionStorage.setItem('app-pinged', today);
    fetch('/api/app/ping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, platform: platform() }),
      keepalive: true,
    }).catch(() => {});
  } catch {}
}

const BUTOANE = [
  { href: '/donations/strangere-de-fonduri-pentru-construirea-bisericii#doneaza', label: 'Donează', icon: Heart },
  { href: '/donations/strangere-de-fonduri-pentru-construirea-bisericii#doneaza', label: 'Pomelnic', icon: ScrollText },
  { href: '/#program', label: 'Program', icon: CalendarDays },
  { href: '/blog', label: 'Noutăți', icon: Newspaper },
  { href: 'tel:+40754857903', label: 'Sună la părinte', icon: Phone },
  { href: LOC_SLUJBE.harta, label: 'Cum ajung', icon: MapPin },
];

/**
 * Ecranul de start al aplicației: următoarea slujbă (cu cât mai e), ultimul
 * anunț și butoane mari. Pe site-ul obișnuit nu apare.
 */
export function AppHome({
  anunt,
  specials = [],
  ajunul = false,
}: {
  anunt: Anunt;
  specials?: Special[];
  ajunul?: boolean;
}) {
  const [show, setShow] = useState(false);
  const [next, setNext] = useState<NextService | null>(null);
  const [notif, setNotif] = useState<StareNotificari | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isApp()) return;
    setShow(true);
    ping();
    stareNotificari().then(setNotif);
    const tick = () => setNext(nextService(new Date(), specials));
    tick();
    const t = setInterval(tick, 30_000);
    return () => clearInterval(t);
  }, [specials]);

  if (!show) return null;

  return (
    <section className="relative isolate overflow-hidden px-4 pb-7 pt-6 text-cream">
      {/* fundal: biserica, întunecată ușor, peste care stau plăcile de sticlă */}
      <img
        src="/firme/render-biserica.jpg"
        alt=""
        aria-hidden
        className="absolute inset-0 -z-20 h-full w-full scale-110 object-cover blur-[2px]"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#1f0906]/70 via-[#2a0b08]/55 to-[#2a0b08]/85" />
      <div className="mx-auto max-w-xl">
        {ajunul && (
          <Link
            href="/ajunul"
            className="mb-3 flex items-center gap-3 rounded-2xl border border-gold/60 bg-burgundy/80 p-3.5 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-xl transition active:scale-[0.98]"
          >
            <CalendarDays className="h-6 w-6 shrink-0 text-gold" />
            <span className="flex-1">
              <span className="block text-[15px] font-semibold text-cream">Părintele vine cu Ajunul</span>
              <span className="block text-[13px] text-cream/80">Căutați-vă strada: ziua și ora la care ajunge.</span>
            </span>
            <span aria-hidden className="text-xl text-gold">
              →
            </span>
          </Link>
        )}
        {next && (
          <div className="relative overflow-hidden rounded-[28px] border border-white/25 bg-white/10 p-5 text-center shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.35)] backdrop-blur-xl">
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-gold/80 to-transparent"
            />
            <p className="font-ceremonial text-[11px] uppercase tracking-[0.24em] text-gold">Următoarea slujbă</p>
            <p className="mt-2 font-display text-3xl leading-tight !text-cream">{next.name}</p>
            <p className="mt-1 text-lg text-cream/90">
              {next.azi ? 'Astăzi' : next.maine ? 'Mâine' : next.day}, ora <strong>{next.time}</strong>
            </p>
            <p className="mt-2 inline-flex rounded-full bg-gold/20 px-3 py-1 text-sm font-semibold text-gold ring-1 ring-gold/40">
              {catMaiEste(next.inMinutes)}
            </p>
            <p className="mt-3 text-[13px] text-cream/70">
              {next.place || `${LOC_SLUJBE.nume} · ${LOC_SLUJBE.adresa}`}
            </p>
          </div>
        )}

        {anunt && (
          <Link
            href={`/blog/${anunt.slug}`}
            className="mt-3 flex items-start gap-3 rounded-2xl border border-white/20 bg-white/10 p-3.5 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-xl"
          >
            <Bell className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
            <span>
              <span className="block text-[11px] uppercase tracking-wider text-gold/90">Ultimul anunț</span>
              <span className="line-clamp-2 text-[15px] text-cream">{anunt.title}</span>
            </span>
          </Link>
        )}

        {(notif === 'oprit' || notif === 'blocat') && (
          <div className="mt-3 rounded-2xl border border-gold/60 bg-gold/15 p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-xl">
            {notif === 'oprit' ? (
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  setNotif(await pornesteNotificari());
                  setBusy(false);
                }}
                className="flex w-full items-center gap-3 text-left disabled:opacity-60"
              >
                <BellRing className="h-6 w-6 shrink-0 text-gold" />
                <span>
                  <span className="block text-[15px] font-semibold text-cream">
                    {busy ? 'Un moment…' : 'Pornește notificările'}
                  </span>
                  <span className="block text-[13px] text-cream/80">
                    Apăsați aici, apoi „Permite”. Vă anunțăm înainte de slujbe.
                  </span>
                </span>
              </button>
            ) : (
              <p className="flex items-start gap-3 text-[13.5px] leading-snug text-cream">
                <BellRing className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                {TEXT_NOTIFICARI_BLOCATE}
              </p>
            )}
          </div>
        )}

        <Link
          href="/sfintele-taine"
          className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-gold/40 bg-white/10 px-4 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-xl transition active:scale-[0.98]"
        >
          <span className="text-left">
            <span className="block font-ceremonial text-[11px] uppercase tracking-[0.2em] text-gold">
              Sfintele Taine
            </span>
            <span className="block text-[15px] text-cream">Botez, cununie, spovedanie, Maslu, parastas</span>
          </span>
          <span aria-hidden className="text-2xl text-gold">
            ›
          </span>
        </Link>

        <div className="mt-3 grid grid-cols-3 gap-2.5">
          {BUTOANE.map((b) => {
            const ext = b.href.startsWith('http');
            const inner = (
              <>
                <b.icon className="h-6 w-6 text-gold" />
                <span className="mt-1.5 text-[12.5px] font-semibold leading-tight text-cream">{b.label}</span>
              </>
            );
            const cls =
              'flex min-h-[84px] flex-col items-center justify-center rounded-2xl border border-white/20 bg-white/10 p-2 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_12px_30px_-18px_rgba(0,0,0,0.8)] backdrop-blur-xl transition active:scale-95 active:bg-white/20';
            return ext || b.href.startsWith('tel:') ? (
              <a
                key={b.label}
                href={b.href}
                className={cls}
                {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                {inner}
              </a>
            ) : (
              <Link key={b.label} href={b.href} className={cls}>
                {inner}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

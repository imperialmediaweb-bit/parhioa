'use client';

import { useEffect, useState } from 'react';
import { Download, Bell, Check, Share, Plus } from 'lucide-react';

type BIPEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

const VAPID = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '';

function urlBase64ToUint8Array(base64: string): Uint8Array {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const b64 = (base64 + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(b64);
  const arr = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
  return arr;
}

/** Big, always-visible install + notifications button for the /instaleaza page. */
export function InstallCTA() {
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);
  const [standalone, setStandalone] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<null | 'instalat' | 'anunturi' | 'manual'>(null);
  const [inApp, setInApp] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    const s =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;
    setStandalone(s);
    const ua = window.navigator.userAgent;
    setIsIOS(/iPad|iPhone|iPod/.test(ua) && !(window as any).MSStream);
    // deschis din WhatsApp / Facebook / Instagram: acolo nu se poate instala
    setInApp(/; wv\)|FBAN|FBAV|FB_IAB|Instagram|WhatsApp/i.test(ua));
    setIsAndroid(/android/i.test(ua));

    const onBIP = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BIPEvent);
    };
    window.addEventListener('beforeinstallprompt', onBIP);
    return () => window.removeEventListener('beforeinstallprompt', onBIP);
  }, []);

  const subscribePush = async () => {
    if (!VAPID || !('serviceWorker' in navigator) || !('PushManager' in window)) return;
    try {
      if (!('Notification' in window)) return;
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') return;
      const reg = await navigator.serviceWorker.ready;
      const sub =
        (await reg.pushManager.getSubscription()) ||
        (await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID),
        }));
      await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscription: sub }),
      });
    } catch {}
  };

  const onClick = async () => {
    setBusy(true);
    try {
      if (standalone) {
        await subscribePush();
        setDone('anunturi');
        return;
      }
      if (!deferred) {
        // Chrome nu oferă instalarea (deja instalată, dezinstalată recent sau browser din WhatsApp):
        // NU spunem „instalată”; arătăm pașii. Anunțurile le pornim oricum.
        await subscribePush();
        setDone('manual');
        return;
      }
      await deferred.prompt();
      let outcome: 'accepted' | 'dismissed' = 'dismissed';
      try {
        outcome = (await deferred.userChoice).outcome;
      } catch {}
      setDeferred(null);
      if (outcome !== 'accepted') return; // a renunțat: rămâne butonul
      await subscribePush();
      setDone('instalat');
    } finally {
      setBusy(false);
    }
  };

  if (done === 'instalat' || done === 'anunturi') {
    return (
      <div className="mx-auto max-w-sm rounded-2xl bg-green-600 px-6 py-4 text-left text-white">
        <p className="flex items-center gap-2 font-medium">
          <Check className="h-5 w-5" /> {done === 'instalat' ? 'Se instalează!' : 'Gata! Vei primi anunțurile.'}
        </p>
        {done === 'instalat' && (
          <p className="mt-1.5 text-sm text-white/90">
            Iconița „Sf. Teodora” apare în câteva secunde. Dacă nu e pe ecran, trageți în sus de jos și căutați „Teodora” în lista de
            aplicații.
          </p>
        )}
      </div>
    );
  }

  if (done === 'manual' || (inApp && !isIOS && !standalone)) {
    return (
      <div className="mx-auto max-w-sm rounded-2xl border border-gold/50 bg-white p-5 text-left">
        <p className="mb-2 font-display text-burgundy">Instalați din meniul Chrome:</p>
        <ol className="space-y-2 text-sm text-ink">
          {inApp && isAndroid && (
            <li className="pb-1">
              <a
                href={`intent://${typeof window !== 'undefined' ? window.location.host : 'parohiasfteodoradelasihla.ro'}/instaleaza#Intent;scheme=https;package=com.android.chrome;end`}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-burgundy px-5 text-base font-semibold text-cream shadow-lg"
              >
                <Download className="h-5 w-5" /> Deschide în Chrome și instalează
              </a>
              <p className="mt-2 text-center text-[12.5px] text-ink-muted">Din Facebook sau WhatsApp nu se poate instala. Butonul vă duce în Chrome.</p>
            </li>
          )}
          {inApp && (
            <li className="flex gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-burgundy text-xs text-cream">!</span>
              {isAndroid
                ? 'Dacă butonul nu merge: apăsați cele 3 puncte de sus și alegeți „Deschide în Chrome” (sau „în browserul extern”).'
                : 'Pagina e deschisă din WhatsApp sau Facebook. Apăsați cele 3 puncte și alegeți „Deschide în browser”.'}
            </li>
          )}
          <li className="flex gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-burgundy text-xs text-cream">1</span>
            În Chrome, apăsați cele 3 puncte din dreapta sus.
          </li>
          <li className="flex gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-burgundy text-xs text-cream">2</span>
            Alegeți „Instalați aplicația” sau „Adăugați pe ecranul de pornire”.
          </li>
          <li className="flex gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-burgundy text-xs text-cream">3</span>
            Dacă scrie „Deschideți aplicația”, e deja instalată: căutați „Teodora” în lista de aplicații și trageți iconița pe ecran.
          </li>
        </ol>
      </div>
    );
  }

  // iPhone/iPad: can't trigger install programmatically — show the steps.
  if (isIOS && !standalone) {
    return (
      <div className="rounded-2xl border border-gold/50 bg-white p-5 text-left max-w-sm mx-auto">
        <p className="font-display text-burgundy mb-2">Pe iPhone / iPad:</p>
        <ol className="text-sm text-ink space-y-2">
          <li className="flex items-center gap-2">
            <span className="h-6 w-6 rounded-full bg-burgundy text-cream text-xs flex items-center justify-center shrink-0">1</span>
            Apasă <Share className="inline h-4 w-4 text-burgundy" /> (Partajează), jos în Safari.
          </li>
          <li className="flex items-center gap-2">
            <span className="h-6 w-6 rounded-full bg-burgundy text-cream text-xs flex items-center justify-center shrink-0">2</span>
            Alege <Plus className="inline h-4 w-4 text-burgundy" /> „Adaugă la ecranul principal”.
          </li>
          <li className="flex items-center gap-2">
            <span className="h-6 w-6 rounded-full bg-burgundy text-cream text-xs flex items-center justify-center shrink-0">3</span>
            Deschide aplicația și apasă „Primește anunțuri”.
          </li>
        </ol>
      </div>
    );
  }

  if (standalone) {
    return (
      <button
        onClick={onClick}
        disabled={busy}
        className="inline-flex items-center gap-2 rounded-full bg-burgundy text-cream px-7 py-3.5 text-lg font-medium hover:bg-burgundy-dark transition disabled:opacity-60"
      >
        <Bell className="h-5 w-5" />
        {busy ? 'Un moment…' : 'Primește anunțuri'}
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      disabled={busy}
      className="inline-flex items-center gap-2 rounded-full bg-burgundy text-cream px-7 py-3.5 text-lg font-medium hover:bg-burgundy-dark transition disabled:opacity-60 shadow-lg"
    >
      <Download className="h-5 w-5" />
      {busy ? 'Un moment…' : 'Instalează aplicația'}
    </button>
  );
}

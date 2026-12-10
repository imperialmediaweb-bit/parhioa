'use client';

import { useEffect, useState } from 'react';
import { Download, Bell, Check, Share, Plus, ArrowDown } from 'lucide-react';
import { TEXT_NOTIFICARI_BLOCATE } from '@/lib/push-client';

type BIPEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

const VAPID = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '';

function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const b64 = (base64 + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(b64);
  const arr = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
  return arr;
}

/** Big, always-visible install + notifications button for the /instaleaza page. */
export function InstallCTA() {
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);
  const [standalone, setStandalone] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<null | 'instalat' | 'anunturi' | 'manual' | 'refuz'>(null);
  const [faraNotif, setFaraNotif] = useState(false);
  const [inApp, setInApp] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [isCriOS, setIsCriOS] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
    const s = window.matchMedia?.('(display-mode: standalone)').matches || window.navigator.standalone === true;
    setStandalone(s);
    const ua = window.navigator.userAgent;
    setIsIOS(/iPad|iPhone|iPod/.test(ua) && !window.MSStream);
    // deschis din WhatsApp / Facebook / Instagram: acolo nu se poate instala
    setInApp(/; wv\)|FBAN|FBAV|FB_IAB|Instagram|WhatsApp/i.test(ua));
    setIsAndroid(/android/i.test(ua));
    setIsCriOS(/CriOS/i.test(ua));

    const onBIP = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BIPEvent);
    };
    window.addEventListener('beforeinstallprompt', onBIP);
    return () => window.removeEventListener('beforeinstallprompt', onBIP);
  }, []);

  const subscribePush = async (): Promise<boolean> => {
    if (!VAPID || !('serviceWorker' in navigator) || !('PushManager' in window)) return false;
    try {
      if (!('Notification' in window)) return false;
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') return false;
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
      return true;
    } catch {
      return false;
    }
  };

  const onClick = async () => {
    setBusy(true);
    try {
      if (standalone) {
        setDone((await subscribePush()) ? 'anunturi' : 'refuz');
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
      setFaraNotif(!(await subscribePush()));
      setDone('instalat');
    } finally {
      setBusy(false);
    }
  };

  if (done === 'refuz') {
    return (
      <div className="mx-auto max-w-sm rounded-2xl border border-gold/60 bg-white px-5 py-4 text-left text-[14.5px] leading-snug text-ink">
        <p className="flex items-start gap-2">
          <Bell className="mt-0.5 h-5 w-5 shrink-0 text-burgundy" /> {TEXT_NOTIFICARI_BLOCATE}
        </p>
      </div>
    );
  }

  if (done === 'instalat' || done === 'anunturi') {
    return (
      <div className="mx-auto max-w-sm rounded-2xl bg-green-600 px-6 py-4 text-left text-white">
        <p className="flex items-center gap-2 font-medium">
          <Check className="h-5 w-5" /> {done === 'instalat' ? 'Se instalează!' : 'Gata! Vei primi anunțurile.'}
        </p>
        {done === 'instalat' && (
          <p className="mt-1.5 text-sm text-white/90">
            Iconița „Sf. Teodora” apare în câteva secunde. Dacă nu e pe ecran, trageți în sus de jos și căutați
            „Teodora” în lista de aplicații.
          </p>
        )}
        {done === 'instalat' && faraNotif && (
          <p className="mt-2 rounded-xl bg-white/15 px-3 py-2 text-sm text-white">
            Notificările nu sunt pornite încă. Deschideți aplicația și apăsați „Pornește notificările”.
          </p>
        )}
      </div>
    );
  }

  if (done === 'manual' || (inApp && !isIOS && !standalone)) {
    return (
      <div className="mx-auto max-w-sm rounded-2xl border border-gold/50 bg-white p-5 text-left">
        <p className="mb-2 font-display text-burgundy">
          {inApp ? 'Încă un pas: deschideți în Chrome' : 'Instalați din meniul Chrome:'}
        </p>
        <ol className="space-y-2 text-sm text-ink">
          {inApp && isAndroid && (
            <li className="pb-1">
              <a
                href={`intent://${typeof window !== 'undefined' ? window.location.host : 'parohiasfteodoradelasihla.ro'}/instaleaza#Intent;scheme=https;package=com.android.chrome;end`}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-burgundy px-5 text-base font-semibold text-cream shadow-lg"
              >
                <Download className="h-5 w-5" /> Deschide în Chrome și instalează
              </a>
              <p className="mt-2 text-center text-[12.5px] text-ink-muted">
                Din Facebook sau WhatsApp nu se poate instala. Butonul vă duce în Chrome.
              </p>
            </li>
          )}
          {inApp && (
            <li className="flex gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-burgundy text-xs text-cream">
                !
              </span>
              {isAndroid
                ? 'Dacă butonul nu merge: apăsați cele 3 puncte de sus și alegeți „Deschide în Chrome” (sau „în browserul extern”).'
                : 'Pagina e deschisă din WhatsApp sau Facebook. Apăsați cele 3 puncte și alegeți „Deschide în browser”.'}
            </li>
          )}
          <li className="flex gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-burgundy text-xs text-cream">
              1
            </span>
            În Chrome, apăsați cele 3 puncte din dreapta sus.
          </li>
          <li className="flex gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-burgundy text-xs text-cream">
              2
            </span>
            Alegeți „Instalați aplicația” sau „Adăugați pe ecranul de pornire”.
          </li>
          <li className="flex gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-burgundy text-xs text-cream">
              3
            </span>
            Dacă scrie „Deschideți aplicația”, e deja instalată: căutați „Teodora” în lista de aplicații și trageți
            iconița pe ecran.
          </li>
        </ol>
      </div>
    );
  }

  // iPhone/iPad: Apple nu permite instalarea dintr-un buton — arătăm pașii, mari și clari.
  if (isIOS && !standalone) {
    const nr =
      'flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-burgundy text-base font-semibold text-cream';
    const ico =
      'mx-0.5 inline-flex h-7 w-7 items-center justify-center rounded-lg border border-burgundy/30 bg-cream-card align-middle text-burgundy';
    const host = typeof window !== 'undefined' ? window.location.host : 'parohiasfteodoradelasihla.ro';
    return (
      <div className="mx-auto max-w-sm rounded-3xl border border-gold/50 bg-white p-5 text-left shadow-lg">
        <p className="font-display text-xl text-burgundy">Pe iPhone, în 3 pași</p>

        {inApp && (
          <div className="mt-3 rounded-2xl bg-burgundy/5 p-3 ring-1 ring-burgundy/15">
            <p className="text-[14px] text-ink">
              Ați venit de pe Facebook. Apăsați întâi butonul de mai jos, apoi urmați cei 3 pași:
            </p>
            <a
              href={`x-safari-https://${host}/instaleaza`}
              className="mt-2 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-burgundy px-5 text-base font-semibold text-cream shadow"
            >
              <Download className="h-5 w-5" /> Deschide și instalează
            </a>
            <p className="mt-2 text-[12.5px] text-ink-muted">
              Dacă butonul nu face nimic: apăsați „···” (jos sau sus, în dreapta) și alegeți „Deschide în browserul
              extern”.
            </p>
          </div>
        )}

        <ol className="mt-4 space-y-4 text-[15px] leading-snug text-ink">
          <li className="flex items-start gap-3">
            <span className={nr}>1</span>
            <span>
              Apăsați butonul <strong>Partajează</strong>{' '}
              <span className={ico}>
                <Share className="h-4 w-4" />
              </span>
              <span className="mt-0.5 block text-[13px] text-ink-muted">
                {isCriOS
                  ? 'În Chrome e sus, în dreapta barei de adresă.'
                  : 'E jos, în mijlocul ecranului. Dacă nu-l vedeți, apăsați întâi „···”.'}
              </span>
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className={nr}>2</span>
            <span>
              Derulați în jos și alegeți <strong>„Adaugă la ecranul principal”</strong>{' '}
              <span className={ico}>
                <Plus className="h-4 w-4" />
              </span>
            </span>
          </li>
          <li className="flex items-start gap-3">
            <span className={nr}>3</span>
            <span>
              Apăsați <strong>„Adaugă”</strong>, sus în dreapta.
              <span className="mt-0.5 block text-[13px] text-ink-muted">
                Iconița „Sf. Teodora” apare pe ecranul telefonului.
              </span>
            </span>
          </li>
        </ol>
        <p className="mt-4 flex items-start gap-2 rounded-2xl bg-cream-card px-3 py-2.5 text-[13.5px] text-ink">
          <Bell className="mt-0.5 h-4 w-4 shrink-0 text-burgundy" />
          La final, deschideți aplicația de pe ecran și apăsați „Primește anunțuri”, ca să primiți notificările pentru
          slujbe.
        </p>
        {!inApp && !isCriOS && (
          <p
            aria-hidden
            className="mt-4 flex animate-bounce items-center justify-center gap-1.5 text-[13px] font-semibold text-burgundy"
          >
            <ArrowDown className="h-4 w-4" /> butonul Partajează e aici, jos
          </p>
        )}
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

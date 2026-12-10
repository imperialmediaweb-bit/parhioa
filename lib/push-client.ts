/** Notificări, partea din telefon: starea lor și pornirea (folosit în aplicație). */
const VAPID = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '';

export type StareNotificari = 'pornit' | 'oprit' | 'blocat' | 'indisponibil';

/** Ce îi spunem omului când a refuzat sau a blocat notificările. */
export const TEXT_NOTIFICARI_BLOCATE =
  'Notificările nu sunt pornite. Ca să le porniți: țineți apăsat pe iconița „Sf. Teodora” → Informații aplicație → Notificări → Permiteți.';

function cheie(base64: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, '+').replace(/_/g, '/'));
  const arr = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
  return arr;
}

const sePoate = () => !!VAPID && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

export async function stareNotificari(): Promise<StareNotificari> {
  if (!sePoate()) return 'indisponibil';
  if (Notification.permission === 'denied') return 'blocat';
  try {
    const reg = await navigator.serviceWorker.ready;
    return (await reg.pushManager.getSubscription()) && Notification.permission === 'granted' ? 'pornit' : 'oprit';
  } catch {
    return 'oprit';
  }
}

/** Cere voie și înscrie telefonul. Întoarce starea de după. */
export async function pornesteNotificari(): Promise<StareNotificari> {
  if (!sePoate()) return 'indisponibil';
  try {
    const perm = await Notification.requestPermission();
    if (perm === 'denied') return 'blocat';
    if (perm !== 'granted') return 'oprit';
    const reg = await navigator.serviceWorker.ready;
    const sub =
      (await reg.pushManager.getSubscription()) ||
      (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: cheie(VAPID) }));
    const res = await fetch('/api/push/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscription: sub }),
    });
    return res.ok ? 'pornit' : 'oprit';
  } catch {
    return 'oprit';
  }
}

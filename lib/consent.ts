/** First-party cookie that records the visitor's choice about marketing cookies. */
export const CONSENT_COOKIE = 'cookie_consent';
export const CONSENT_EVENT = 'consent-change';

export type Consent = 'granted' | 'denied';

const ONE_YEAR = 60 * 60 * 24 * 365;

export function readConsent(): Consent | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${CONSENT_COOKIE}=(granted|denied)`));
  return (match?.[1] as Consent | undefined) ?? null;
}

export function writeConsent(value: Consent | null): void {
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie =
    value === null
      ? `${CONSENT_COOKIE}=; Max-Age=0; Path=/; SameSite=Lax${secure}`
      : `${CONSENT_COOKIE}=${value}; Max-Age=${ONE_YEAR}; Path=/; SameSite=Lax${secure}`;
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT));
}

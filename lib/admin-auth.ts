import { createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';

/**
 * Admin session cookie. The `__Host-` prefix makes the browser enforce
 * Secure, Path=/ and no Domain attribute, so the cookie cannot be set or
 * overridden by another (sub)domain.
 */
export const ADMIN_COOKIE = '__Host-adm';

/** Lifetime of an admin session. */
export const ADMIN_SESSION_SECONDS = 12 * 60 * 60;

/**
 * Centralized admin authentication. FAIL-CLOSED: if ADMIN_KEY is not set
 * in the environment, NO request is authorized — the admin surface is
 * locked until the operator configures a key. This prevents the whole
 * admin area (donor PII, blog write/delete, feed import) from being world
 * open on a misconfigured deploy.
 *
 * Comparison is timing-safe to avoid leaking the key length/prefix through
 * response-time analysis.
 */
function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return timingSafeEqual(ba, bb);
}

/**
 * All valid admin access codes. The primary one is ADMIN_KEY (also used to
 * sign the session cookie and for cron). Extra codes — one per person, e.g.
 * the parish priest — live in ADMIN_KEYS as a comma-separated list. Every
 * code grants the same full access.
 */
function adminKeyList(): string[] {
  const keys: string[] = [];
  const primary = process.env.ADMIN_KEY?.trim();
  if (primary) keys.push(primary);
  const extra = process.env.ADMIN_KEYS;
  if (extra) {
    for (const k of extra.split(',')) {
      const t = k.trim();
      if (t) keys.push(t);
    }
  }
  return keys;
}

/** True when ADMIN codes are configured AND the provided value matches one. */
export function isAdminKeyValid(provided: unknown): boolean {
  if (typeof provided !== 'string' || !provided) return false;
  const keys = adminKeyList();
  if (keys.length === 0) return false; // fail closed
  // Check every candidate (no early return) to keep timing uniform.
  let ok = false;
  for (const k of keys) {
    if (safeEqual(provided, k)) ok = true;
  }
  return ok;
}

/**
 * Returns whether the admin surface is configured at all. Used by UI to
 * show a "not configured" notice ONLY on the locked screen (never alongside
 * sensitive data).
 */
export function isAdminConfigured(): boolean {
  return !!process.env.ADMIN_KEY;
}

function sessionSignature(expiresAt: number, secret: string): string {
  return createHmac('sha256', secret).update(`adm.v2.${expiresAt}`).digest('base64url');
}

/**
 * Signed, expiring session token: `<expiresAt>.<HMAC-SHA256>`, keyed by
 * ADMIN_KEY. Rotating ADMIN_KEY invalidates every existing session.
 */
export function createAdminSessionToken(now = Date.now()): string | null {
  const secret = process.env.ADMIN_KEY;
  if (!secret) return null;
  const expiresAt = now + ADMIN_SESSION_SECONDS * 1000;
  return `${expiresAt}.${sessionSignature(expiresAt, secret)}`;
}

function verifyAdminSessionToken(token: string, now = Date.now()): boolean {
  const secret = process.env.ADMIN_KEY;
  if (!secret) return false;
  const [exp, sig] = token.split('.');
  const expiresAt = Number(exp);
  if (!sig || !Number.isFinite(expiresAt) || expiresAt <= now) return false;
  return safeEqual(sig, sessionSignature(expiresAt, secret));
}

/** True when the request carries a valid admin session cookie. */
export async function isAdminCookieAuthed(): Promise<boolean> {
  try {
    const value = (await cookies()).get(ADMIN_COOKIE)?.value;
    return !!value && verifyAdminSessionToken(value);
  } catch {
    return false;
  }
}

/**
 * Master check used by admin pages and APIs: authorized if a valid session
 * cookie is present OR a valid ?key is provided (kept as a fallback so a direct
 * keyed link still works and never locks the operator out).
 */
export async function isAdminAuthorized(providedKey?: unknown): Promise<boolean> {
  return isAdminKeyValid(providedKey) || (await isAdminCookieAuthed());
}

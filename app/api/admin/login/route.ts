import { NextRequest, NextResponse } from 'next/server';
import { isAdminKeyValid, createAdminSessionToken, ADMIN_COOKIE, ADMIN_SESSION_SECONDS } from '@/lib/admin-auth';
import { rateLimitMulti } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

/**
 * Admin login: exchange the secret code for a short session cookie, so the key
 * no longer needs to live in the URL. Rate-limited to blunt brute force.
 */
export async function POST(req: NextRequest) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  const limit = rateLimitMulti(`admin-login:${ip}`, [
    { label: 'burst', max: 5, windowMs: 60_000 },
    { label: 'hour', max: 20, windowMs: 60 * 60_000 },
  ]);
  if (!limit.ok) {
    return NextResponse.json(
      { error: 'Prea multe încercări. Reveniți peste câteva minute.' },
      { status: 429, headers: { 'Retry-After': String(Math.ceil(limit.retryAfterMs / 1000)) } },
    );
  }

  const body: { code?: unknown } = await req.json().catch(() => ({}));
  // telefonul pune uneori spații la capete — le ignorăm
  const code = String(body.code ?? '').trim();
  const token = createAdminSessionToken();

  if (!token || !isAdminKeyValid(code)) {
    return NextResponse.json({ error: 'Cod greșit.' }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    path: '/',
    maxAge: ADMIN_SESSION_SECONDS,
  });
  return res;
}

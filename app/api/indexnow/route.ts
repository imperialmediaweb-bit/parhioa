import { NextRequest, NextResponse } from 'next/server';
import sitemap from '@/app/sitemap';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';

/**
 * IndexNow ping — notifies Bing (and other IndexNow engines) that the site's
 * pages changed, so they re-crawl in minutes instead of days. Call it after
 * publishing new content (post-deploy hook, cron, or by hand).
 *
 * Auth: pass CRON_SECRET as ?key=… or `Authorization: Bearer …`. The IndexNow
 * key itself is public (served at /<key>.txt); only the trigger is protected.
 *
 *   GET /api/indexnow?key=CRON_SECRET          → submit every sitemap URL
 *   GET /api/indexnow?key=CRON_SECRET&url=/x   → submit just one path
 */
const INDEXNOW_KEY = '666c338f8ff8714238079de9ec0ed773';
const HOST = new URL(SITE_URL).host;

function authorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const q = req.nextUrl.searchParams.get('key');
  const bearer = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  return q === secret || bearer === secret;
}

async function collectUrls(req: NextRequest): Promise<string[]> {
  const one = req.nextUrl.searchParams.get('url');
  if (one) return [one.startsWith('http') ? one : `${SITE_URL}${one.startsWith('/') ? one : `/${one}`}`];
  const entries = await sitemap();
  return Array.from(new Set(entries.map((e) => e.url)));
}

export async function GET(req: NextRequest) {
  if (!authorized(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const urlList = await collectUrls(req);
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: HOST,
        key: INDEXNOW_KEY,
        keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
        urlList,
      }),
    });
    // IndexNow returns 200/202 on success; it has no response body.
    return NextResponse.json({
      ok: res.ok,
      status: res.status,
      submitted: urlList.length,
      urls: urlList,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'IndexNow failed' }, { status: 500 });
  }
}

// Allow POST too (same behavior), so a deploy webhook can hit it.
export const POST = GET;

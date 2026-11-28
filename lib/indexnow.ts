import { SITE_URL } from './site';

/**
 * IndexNow — instantly tells Bing (and other IndexNow engines) that URLs
 * changed, so they re-crawl in minutes. Used both by the manual trigger route
 * (/api/indexnow) and automatically when new posts are published.
 *
 * The key is public (served at /<key>.txt); there is no secret here.
 */
export const INDEXNOW_KEY = '666c338f8ff8714238079de9ec0ed773';

/** Normalize a path or absolute URL to an absolute site URL. */
function toAbsolute(u: string): string {
  if (u.startsWith('http')) return u;
  return `${SITE_URL}${u.startsWith('/') ? u : `/${u}`}`;
}

/**
 * Submit up to 10,000 URLs to IndexNow. Never throws — a failed ping must not
 * break the publishing flow; it just returns ok:false.
 */
export async function submitToIndexNow(
  urls: string[],
): Promise<{ ok: boolean; status: number; submitted: number }> {
  const urlList = Array.from(new Set(urls.map(toAbsolute))).slice(0, 10000);
  if (urlList.length === 0) return { ok: true, status: 0, submitted: 0 };
  const host = new URL(SITE_URL).host;
  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host,
        key: INDEXNOW_KEY,
        keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
        urlList,
      }),
    });
    return { ok: res.ok, status: res.status, submitted: urlList.length };
  } catch {
    return { ok: false, status: 0, submitted: urlList.length };
  }
}

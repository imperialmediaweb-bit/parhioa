import { SITE_URL } from './site';

/**
 * IndexNow — anunță Bing (și Yandex, Seznam, Naver, care împart protocolul)
 * imediat ce o pagină e publicată sau modificată. Cheia NU e un secret: prin
 * protocol e publică, servită din /public/<cheie>.txt ca să dovedească
 * proprietatea asupra domeniului.
 */
export const INDEXNOW_KEY = '97f041c8123c3b2ec1448dd9c70d6e92';
const ENDPOINT = 'https://api.indexnow.org/indexnow';

export async function submitToIndexNow(paths: string[]): Promise<{ ok: boolean; status: number; count: number }> {
  const host = new URL(SITE_URL).host;
  const urlList = Array.from(
    new Set(paths.map((p) => (p.startsWith('http') ? p : `${SITE_URL}${p.startsWith('/') ? p : `/${p}`}`))),
  ).filter((u) => new URL(u).host === host);
  if (!urlList.length) return { ok: true, status: 0, count: 0 };
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host,
        key: INDEXNOW_KEY,
        keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
        urlList: urlList.slice(0, 10000),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    // 200 = acceptat, 202 = acceptat, cheia urmează să fie validată.
    return { ok: res.status === 200 || res.status === 202, status: res.status, count: urlList.length };
  } catch (err) {
    console.error('[indexnow] submit failed:', err);
    return { ok: false, status: 0, count: urlList.length };
  }
}

/** Pentru apeluri „trimite și uită” după publicare: nu blochează răspunsul. */
export function notifyIndexNow(paths: string[]): void {
  submitToIndexNow(paths)
    .then((r) => console.log(`[indexnow] ${r.count} URL → HTTP ${r.status}`))
    .catch(() => {});
}

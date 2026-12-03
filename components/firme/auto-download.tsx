'use client';

import { useEffect } from 'react';

/** Descarcă automat contractul (o singură dată) imediat după ce a fost generat. */
export function AutoDownload({ url, id }: { url: string; id: string }) {
  useEffect(() => {
    const key = `contract-descarcat-${id}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
    } catch {}
    const a = document.createElement('a');
    a.href = url;
    a.download = '';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }, [url, id]);
  return null;
}

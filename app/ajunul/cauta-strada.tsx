'use client';

import { useMemo, useState } from 'react';
import type { ZiAjun } from '@/lib/ajunul';

/** Fără diacritice și fără „nr.”, ca „primaverii 6” să găsească „Primăverii nr. 6”. */
function normalize(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\bnr\.?\s*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function CautaStrada({ zile }: { zile: ZiAjun[] }) {
  const [q, setQ] = useState('');
  const cautat = normalize(q);

  const rezultat = useMemo(() => {
    if (!cautat) return zile;
    const cuvinte = cautat.split(' ');
    return zile
      .map((z) => ({
        ...z,
        intervale: z.intervale.filter((i) => i.locuri.some((loc) => cuvinte.every((c) => normalize(loc).includes(c)))),
      }))
      .filter((z) => z.intervale.length > 0);
  }, [cautat, zile]);

  return (
    <div>
      <label htmlFor="cauta-strada" className="block font-medium mb-2">
        Caută strada
      </label>
      <input
        id="cauta-strada"
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="ex. Primăverii 6 sau Elie Radu"
        autoComplete="street-address"
        className="w-full rounded-lg border border-gold/40 bg-white px-4 py-3 text-[17px] focus:outline-none focus:ring-2 focus:ring-burgundy/40"
      />

      <div aria-live="polite" className="mt-8 space-y-8">
        {rezultat.length === 0 && (
          <p className="text-ink-muted">
            Nu am găsit „{q}” în program. Încercați doar numele străzii sau sunați-l pe părinte.
          </p>
        )}
        {rezultat.map((z) => (
          <section key={z.date} aria-labelledby={`zi-${z.date}`}>
            <h2 id={`zi-${z.date}`} className="font-display text-2xl text-burgundy">
              {z.titlu} <span className="text-ink font-normal">· {z.zi}</span>
            </h2>
            <ul className="mt-3 divide-y divide-gold/20 rounded-xl border border-gold/30 bg-white/70">
              {z.intervale.map((i) => (
                <li key={`${i.start}-${i.locuri[0]}`} className="flex gap-4 px-4 py-3">
                  <span className="shrink-0 w-28 font-semibold tabular-nums text-burgundy">
                    {i.start}–{i.end}
                  </span>
                  <span className="space-y-0.5">
                    {i.locuri.map((loc) => (
                      <span key={loc} className="block">
                        {loc}
                      </span>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

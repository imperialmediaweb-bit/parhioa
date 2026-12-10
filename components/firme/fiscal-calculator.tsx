'use client';

import { useState } from 'react';
import { Calculator } from 'lucide-react';

const PRET_CARAMIDA = 2.9;

function num(s: string) {
  return Number(String(s).replace(/[^\d]/g, '')) || 0;
}
const lei = (n: number) => `${Math.floor(n).toLocaleString('ro-RO')} lei`;

/**
 * Cât poate scădea o firmă din impozitul pe profit (Codul fiscal art. 25
 * alin. (4) lit. i): cea mai mică dintre 0,75% din cifra de afaceri și 20%
 * din impozitul pe profit. Informativ — se confirmă cu contabilul.
 */
export function FiscalCalculator() {
  const [ca, setCa] = useState('2000000');
  const [imp, setImp] = useState('40000');
  const a = num(ca) * 0.0075;
  const b = num(imp) * 0.2;
  const max = Math.min(a, b);
  const caramizi = Math.floor(max / PRET_CARAMIDA);

  return (
    <div className="rounded-3xl border border-gold/40 bg-white/90 p-5 shadow-[0_30px_70px_-40px_rgba(101,26,20,0.55)] backdrop-blur sm:p-7">
      <div className="flex items-center gap-2.5">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-burgundy text-cream">
          <Calculator className="h-5 w-5" />
        </span>
        <div>
          <p className="font-display text-xl text-navy leading-tight">Cât puteți direcționa?</p>
          <p className="text-[12px] text-ink-soft">Calcul orientativ pentru firme plătitoare de impozit pe profit</p>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block min-w-0">
          <span className="text-[13px] font-semibold text-navy">Cifra de afaceri anuală (lei)</span>
          <input
            inputMode="numeric"
            value={num(ca).toLocaleString('ro-RO')}
            onChange={(e) => setCa(e.target.value)}
            className="mt-1 w-full rounded-xl border border-gold/40 bg-cream/50 px-3.5 py-2.5 text-[15px] outline-none focus:border-burgundy"
          />
        </label>
        <label className="block min-w-0">
          <span className="text-[13px] font-semibold text-navy">Impozitul pe profit estimat (lei)</span>
          <input
            inputMode="numeric"
            value={num(imp).toLocaleString('ro-RO')}
            onChange={(e) => setImp(e.target.value)}
            className="mt-1 w-full rounded-xl border border-gold/40 bg-cream/50 px-3.5 py-2.5 text-[15px] outline-none focus:border-burgundy"
          />
        </label>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 text-center">
        <div
          className={`rounded-2xl p-3 ring-1 ${a <= b ? 'bg-burgundy/5 ring-burgundy/30' : 'bg-cream/60 ring-gold/30'}`}
        >
          <p className="text-[11px] uppercase tracking-wider text-ink-soft">0,75% din cifra de afaceri</p>
          <p className="font-display text-lg text-navy">{lei(a)}</p>
        </div>
        <div
          className={`rounded-2xl p-3 ring-1 ${b < a ? 'bg-burgundy/5 ring-burgundy/30' : 'bg-cream/60 ring-gold/30'}`}
        >
          <p className="text-[11px] uppercase tracking-wider text-ink-soft">20% din impozitul pe profit</p>
          <p className="font-display text-lg text-navy">{lei(b)}</p>
        </div>
      </div>
      <div className="mt-4 rounded-2xl bg-gradient-to-r from-burgundy to-burgundy-light p-4 text-center text-cream">
        <p className="text-[12px] uppercase tracking-[0.18em] text-cream/80">Se scade din impozit, cel mult</p>
        <p className="font-display text-3xl sm:text-4xl">{lei(max)}</p>
        {caramizi > 0 && (
          <p className="mt-1 text-sm text-cream/90">
            adică ≈ <strong>{caramizi.toLocaleString('ro-RO')} cărămizi</strong> pentru biserică, la 2,90 lei bucata
          </p>
        )}
      </div>
      <p className="mt-3 text-[11.5px] leading-relaxed text-ink-soft">
        Regula din Codul fiscal (art. 25 alin. 4 lit. i): se scade cea mai mică dintre cele două valori.
        Microîntreprinderile pot sponsoriza, dar din 2026 nu mai scad sponsorizarea din impozit. Calculul e orientativ —
        confirmați cu contabilul firmei.
      </p>
    </div>
  );
}

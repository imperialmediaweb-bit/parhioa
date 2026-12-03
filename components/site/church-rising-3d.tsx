'use client';

import { useCallback, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion, useInView } from 'framer-motion';

// 3D church is client-only (WebGL) — never SSR it.
const Church3D = dynamic(() => import('./church-3d'), {
  ssr: false,
  loading: () => (
    <div className="w-full flex items-center justify-center" style={{ height: 'min(68vh, 440px)' }}>
      <div className="h-8 w-8 rounded-full border-2 border-gold border-t-transparent animate-spin" />
    </div>
  ),
});

/**
 * „Biserica se ridică" — a 3D Orthodox church that rises stage by stage. It is
 * driven by the real building progress; a minimum floor keeps it dignified
 * (never an empty platform). The money sum is never shown.
 */
const STAGES = [
  { label: 'Temelie', at: 18 },
  { label: 'Ziduri', at: 55 },
  { label: 'Acoperiș', at: 75 },
  { label: 'Turlă', at: 90 },
  { label: 'Cruce', at: 98 },
] as const;

/** Sunet de cărămidă așezată pe zid (sintetizat, fără fișiere). */
function useBrickSound() {
  const ctxRef = useRef<AudioContext | null>(null);
  const last = useRef(0);
  const unlock = useCallback(() => {
    try {
      if (!ctxRef.current) {
        const AC = window.AudioContext || (window as any).webkitAudioContext;
        if (AC) ctxRef.current = new AC();
      }
      ctxRef.current?.resume();
    } catch {}
  }, []);
  const play = useCallback(() => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    const now = ctx.currentTime;
    if (now - last.current < 0.05) return;
    last.current = now;
    try {
      // „clac”: zgomot scurt filtrat + o bufnitură joasă
      const len = Math.floor(ctx.sampleRate * 0.09);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1400 + Math.random() * 500;
      bp.Q.value = 1.1;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.55, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      src.connect(bp).connect(g).connect(ctx.destination);
      src.start(now);
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(150, now);
      o.frequency.exponentialRampToValueAtTime(70, now + 0.1);
      const og = ctx.createGain();
      og.gain.setValueAtTime(0.35, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      o.connect(og).connect(ctx.destination);
      o.start(now);
      o.stop(now + 0.13);
    } catch {}
  }, []);
  return { unlock, play };
}

export function ChurchRising3D({
  percent,
  donors = 0,
  floor = 18,
  myBricks = 0,
}: {
  percent: number;
  donors?: number;
  /** cărămizile donatorului de acum (pe pagina de mulțumire): le „pune” el pe zid */
  myBricks?: number;
  /** minimum shown stage (defaults to the real construction stage, ~18%) */
  floor?: number;
}) {
  const pct = Math.max(floor, Math.min(100, Math.round(percent)));
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  // Încărcăm 3D-ul (JS + WebGL) abia când macheta se apropie de ecran.
  const near = useInView(ref, { once: true, margin: '400px' });
  const [dropKey, setDropKey] = useState(0);
  const [placed, setPlaced] = useState(0);
  const sound = useBrickSound();
  const onLand = useCallback(() => {
    sound.play();
    setPlaced((n) => n + 1);
  }, [sound]);
  const shown = Math.min(36, myBricks);

  return (
    <div ref={ref} className="relative mx-auto w-full max-w-2xl">
      <div
        className="relative overflow-hidden rounded-[18px]"
        style={{
          border: '1px solid rgba(201,163,97,0.45)',
          background: 'linear-gradient(180deg,#fbf4e6 0%,#f5ead3 100%)',
          boxShadow: '0 30px 60px -34px rgba(101,26,20,0.5)',
        }}
      >
        {near ? (
          <Church3D
            percent={pct}
            hasDonations={donors > 0}
            dropCount={shown}
            dropKey={dropKey}
            onBrickLand={onLand}
          />
        ) : (
          <div style={{ height: 'min(68vh, 440px)' }} aria-hidden />
        )}
        <div
          className="pointer-events-none absolute inset-0"
          style={{ boxShadow: 'inset 0 0 50px 4px rgba(61,15,10,0.1)' }}
          aria-hidden
        />
        {/* legenda: ce e construit și ce urmează */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1 rounded-lg bg-white/85 px-3 py-2 text-[11px] leading-tight text-ink shadow-sm backdrop-blur-sm">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-sm border border-[#1c1c1c] bg-[#dcd8cc]" /> Plin = construit
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-sm border border-[#1c1c1c] bg-[#a85a35]" /> Cărămidă = se zidește acum
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded-sm border border-dashed border-[#6e5a40]" /> Contur = urmează
          </span>
        </div>
      </div>

      {myBricks > 0 && (
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => {
              sound.unlock();
              setPlaced(0);
              setDropKey((k) => k + 1);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-burgundy px-6 py-3 text-sm font-semibold text-cream shadow-lg hover:bg-burgundy-dark transition-colors"
          >
            🧱 {dropKey === 0 ? 'Pune-ți cărămizile în zid' : 'Mai pune o dată'}
          </button>
          <p className="mt-2 text-sm text-ink-muted" aria-live="polite">
            {dropKey === 0
              ? `Ai dăruit ${myBricks} ${myBricks === 1 ? 'cărămidă' : 'cărămizi'} pentru biserică.`
              : placed >= shown
                ? `Cele ${myBricks} ${myBricks === 1 ? 'cărămidă a ta a fost pusă' : 'cărămizi ale tale au fost puse'} în zid. Mulțumim!`
                : 'Se pun cărămizile tale…'}
          </p>
        </div>
      )}

      <div className="mt-4">
        <div className="h-2.5 rounded-full bg-burgundy/10 overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ background: 'linear-gradient(90deg,#c9a361,#EAC784,#8a2a1f)' }}
            initial={{ width: 0 }}
            animate={inView ? { width: `${pct}%` } : {}}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between">
          <span className="font-display text-burgundy">
            Biserica e ridicată <strong>{pct}%</strong>
          </span>
          {donors > 0 && (
            <span className="text-ink-soft text-xs">
              {donors} {donors === 1 ? 'ctitor' : 'ctitori'}
            </span>
          )}
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {STAGES.map((s) => (
            <span
              key={s.label}
              className={`text-[11px] px-2 py-0.5 rounded-full border transition-colors ${
                pct >= s.at
                  ? 'bg-gold/20 border-gold text-burgundy'
                  : 'bg-transparent border-border text-ink-soft/60'
              }`}
            >
              {pct >= s.at ? '✓ ' : ''}
              {s.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

'use client';

import { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, useMotionValueEvent, useReducedMotion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { SCHITA_PATHS, SCHITA_SOL, SCHITA_VIEWBOX } from './schita-paths';

// întâi pământul, apoi biserica de jos în sus
const LINII = [SCHITA_SOL, ...SCHITA_PATHS];

/**
 * „De la schiță la biserică”: schița părintelui se desenează singură, linie cu
 * linie, de la temelie spre cruce, pe măsură ce derulezi. La final apare textul
 * care trimite spre macheta 3D de mai jos.
 */
export function SchitaDesen() {
  const wrap = useRef<HTMLDivElement>(null);
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start start', 'end end'] });

  // desenul ocupă 0–82% din derulare; restul e pentru text
  const draw = useTransform(scrollYProgress, [0.02, 0.82], [0, 1], { clamp: true });
  const finalOpacity = useTransform(scrollYProgress, [0.78, 0.92], [0, 1]);
  const finalY = useTransform(scrollYProgress, [0.78, 0.92], [16, 0]);
  const hintOpacity = useTransform(scrollYProgress, [0, 0.08], [1, 0]);

  const n = LINII.length;
  const apply = (p: number) => {
    // fiecare linie are fereastra ei; ferestrele se suprapun ca mâna să pară continuă
    const span = 3 / n;
    for (let i = 0; i < n; i++) {
      const el = paths.current[i];
      if (!el) continue;
      const start = (i / n) * (1 - span);
      const t = Math.min(1, Math.max(0, (p - start) / span));
      el.style.strokeDashoffset = String(1 - t);
    }
  };

  useMotionValueEvent(draw, 'change', (v) => {
    if (!reduce) apply(v);
  });
  useEffect(() => {
    apply(reduce ? 1 : draw.get());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);

  return (
    <section ref={wrap} aria-labelledby="schita-titlu" className="relative h-[230vh] bg-[#f7ecdc]">
      <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-center overflow-hidden px-4 pt-16 sm:pt-20">
        {/* hârtie: puțină textură caldă */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              'radial-gradient(ellipse at center, rgba(255,250,240,0.9) 0%, rgba(247,236,220,0) 70%), repeating-linear-gradient(0deg, rgba(120,80,40,0.035) 0 1px, transparent 1px 28px)',
          }}
        />

        <div className="relative z-10 text-center">
          <p className="font-ceremonial text-[11px] uppercase tracking-[0.24em] text-[#9a7432]">De la schiță la biserică</p>
          <h2 id="schita-titlu" className="mt-2 font-display text-3xl text-burgundy sm:text-4xl md:text-5xl">
            Totul a început cu un desen
          </h2>
        </div>

        <svg
          viewBox={SCHITA_VIEWBOX}
          role="img"
          aria-label="Schița bisericii Sfânta Cuvioasă Teodora de la Sihla, desenată linie cu linie"
          className="relative z-10 mt-4 h-[44svh] max-h-[620px] w-auto max-w-full sm:h-[56svh]"
          fill="none"
          stroke="#4a1a14"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {LINII.map((d, i) => (
            <path
              key={i}
              d={d}
              pathLength={1}
              vectorEffect="non-scaling-stroke"
              strokeDasharray="1"
              strokeDashoffset={1}
              ref={(el) => {
                paths.current[i] = el;
              }}
            />
          ))}
        </svg>

        <motion.p
          style={{ opacity: hintOpacity }}
          className="relative z-10 mt-2 text-[13px] italic text-ink-muted"
        >
          Derulați încet — schița se desenează singură
        </motion.p>

        <motion.div
          style={{ opacity: finalOpacity, y: finalY }}
          className="relative z-10 mt-3 text-center"
        >
          <p className="font-display text-2xl italic text-burgundy sm:text-3xl">…și din darul vostru devine biserică.</p>
          <a
            href="#biserica-3d"
            className="mt-3 inline-flex items-center gap-2 font-ceremonial text-[12px] uppercase tracking-[0.18em] text-burgundy underline-offset-4 hover:underline"
          >
            Vedeți macheta 3D <ArrowDown className="h-4 w-4" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}

'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion, useInView } from 'framer-motion';
import { Flacari, type Flacara } from './flacari';

/** Cruce cu trei brațe, ca ornament. */
export function Cruce({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 34"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      aria-hidden
    >
      <path d="M12 2v30M7 8h10M4 15h16M8 26l8-4" />
    </svg>
  );
}

/**
 * Poză în ramă cu arc (ca o fereastră de biserică), cu margine aurie.
 * Se „dezvelește” de jos în sus când intră în ecran și are o mișcare lentă la derulare.
 */
export function ArchImage({
  src,
  alt,
  detail,
  detailAlt = '',
  dark = false,
  flip = false,
  ratio = 1.5,
  flacari,
}: {
  src: string;
  alt: string;
  /** lățime / înălțime a pozei (1.5 = pe lat, 0.667 = pe înalt) */
  ratio?: number;
  flacari?: Flacara[];
  /** a doua poză, mică, rotundă, suprapusă în colț (ex. verighetele) */
  detail?: string;
  detailAlt?: string;
  dark?: boolean;
  flip?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-7%', '7%']);
  const detailY = useTransform(scrollYProgress, [0, 1], [26, -26]);

  return (
    <div ref={ref} className="relative mx-auto w-full max-w-[460px]">
      {/* aură */}
      <div
        aria-hidden
        className={`absolute -inset-6 rounded-t-[999px] blur-3xl ${dark ? 'bg-gold/20' : 'bg-gold/30'}`}
      />
      <motion.div
        initial={reduce ? false : { clipPath: 'inset(100% 0% 0% 0% round 999px 999px 24px 24px)', opacity: 0.4 }}
        whileInView={{ clipPath: 'inset(0% 0% 0% 0% round 999px 999px 24px 24px)', opacity: 1 }}
        viewport={{ once: true, margin: '-12% 0px' }}
        transition={{ duration: 1.25, ease: [0.16, 1, 0.3, 1] }}
        className="relative rounded-b-3xl rounded-t-[999px] bg-gradient-to-b from-[#f5dca6] via-[#EAC784] to-[#b88a2e] p-[3px] shadow-[0_40px_80px_-40px_rgba(60,15,10,0.8)]"
      >
        <div className={`rounded-b-[21px] rounded-t-[999px] p-[6px] ${dark ? 'bg-[#2a0b08]' : 'bg-cream'}`}>
          <div className="relative aspect-[4/5] overflow-hidden rounded-b-[16px] rounded-t-[999px]">
            {/* stratul pozei: are exact proporția pozei, ca flăcările să cadă pe lumânări */}
            <motion.div
              className="absolute"
              style={
                ratio >= 0.702
                  ? {
                      height: '114%',
                      aspectRatio: String(ratio),
                      left: '50%',
                      top: '-7%',
                      x: '-50%',
                      y: reduce ? 0 : y,
                    }
                  : {
                      width: '100%',
                      aspectRatio: String(ratio),
                      left: 0,
                      top: `${-((0.8 / ratio - 1) * 50)}%`,
                      y: reduce ? 0 : y,
                    }
              }
            >
              <img src={src} alt={alt} loading="lazy" fetchPriority="low" className="h-full w-full object-cover" />
              <Flacari puncte={flacari} />
            </motion.div>
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-[#2a0b08]/35 via-transparent to-transparent"
            />
          </div>
        </div>
      </motion.div>

      {/* crucea din vârful arcului */}
      <span
        aria-hidden
        className="absolute left-1/2 top-0 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-b from-[#f5dca6] to-[#c9a361] text-burgundy-dark shadow-lg ring-4 ring-white/40"
      >
        <Cruce className="h-6 w-5" />
      </span>

      {detail && (
        <motion.div
          style={{ y: reduce ? 0 : detailY }}
          className={`absolute -bottom-6 ${flip ? '-left-3 sm:-left-10' : '-right-3 sm:-right-10'} aspect-square w-[40%] min-w-[124px]`}
        >
          <motion.div
            initial={reduce ? false : { scale: 0.6, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true, margin: '-10% 0px' }}
            transition={{ duration: 0.9, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="h-full w-full rounded-full bg-gradient-to-b from-[#f5dca6] to-[#b88a2e] p-[3px] shadow-[0_24px_50px_-20px_rgba(40,10,8,0.9)]"
          >
            <img
              src={detail}
              alt={detailAlt}
              loading="lazy"
              fetchPriority="low"
              className={`h-full w-full rounded-full border-4 object-cover ${dark ? 'border-[#2a0b08]' : 'border-cream'}`}
            />
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}

/** Titlu care apare cuvânt cu cuvânt. */
export function TitluViu({ text, className = '' }: { text: string; className?: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLHeadingElement>(null);
  // urmărim titlul întreg (nu cuvintele ascunse), ca să pornească sigur
  const inView = useInView(ref, { once: true, margin: '-8% 0px' });
  const words = text.split(' ');
  return (
    <h2 ref={ref} className={className}>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <motion.span
            className="inline-block"
            initial={reduce ? false : { y: '110%' }}
            animate={{ y: inView || reduce ? '0%' : '110%' }}
            transition={{ duration: 0.8, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
          >
            {w}
            {i < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </h2>
  );
}

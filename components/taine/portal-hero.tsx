'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform, useMotionTemplate, useReducedMotion } from 'framer-motion';
import { Phone, MessageCircle, ChevronDown } from 'lucide-react';
import { Brau } from '@/components/site/brau';
import { Flacari, type Flacara } from './flacari';

const FLACARI_HERO: Flacara[] = [
  [16.8, 50.2, 1.3], [9.3, 52.5, 1.2], [22.4, 59.1, 1.1], [4.2, 56.7, 1.1], [1.2, 57.4, 1], [14.3, 56.9, 1.1], [12.1, 48.6, 1.1], [7.3, 56.4, 1], [19.5, 54, 1.2], [21.5, 55.9, 1],
  [40.5, 30, 1], [82.8, 25.8, 1], [29, 35, 0.9],
];

/**
 * Intrarea în pagină: o arcadă de biserică prin care se vede interiorul.
 * La derulare, arcada se deschide până umple ecranul — „intri” în biserică.
 */
export function PortalHero({ tel, wa }: { tel: string; wa: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start start', 'end end'] });

  // arcada: de la „ușă” (margini mari) la tot ecranul
  const top = useTransform(scrollYProgress, [0, 0.7], [40, 0]);
  const side = useTransform(scrollYProgress, [0, 0.7], [16, 0]);
  const radius = useTransform(scrollYProgress, [0, 0.55, 0.7], [999, 999, 0]);
  const clipGold = useMotionTemplate`inset(${top}% ${side}% 0% ${side}% round ${radius}px ${radius}px 0px 0px)`;
  const clipImg = useMotionTemplate`inset(calc(${top}% + 3px) calc(${side}% + 3px) 0% calc(${side}% + 3px) round ${radius}px ${radius}px 0px 0px)`;
  const shade = useTransform(scrollYProgress, [0.35, 0.8], [0, 1]);
  const titleY = useTransform(scrollYProgress, [0, 0.7], ['0%', '14%']);
  const ctaOpacity = useTransform(scrollYProgress, [0.62, 0.85], [0, 1]);
  const ctaY = useTransform(scrollYProgress, [0.62, 0.85], [24, 0]);
  const hint = useTransform(scrollYProgress, [0, 0.12], [1, 0]);

  const full = 'inset(0% 0% 0% 0% round 0px)';

  return (
    <section ref={wrap} className={`relative bg-[#1c0705] text-cream ${reduce ? '' : 'h-[190vh]'}`}>
      <div className={`${reduce ? 'relative min-h-[100svh]' : 'sticky top-0 h-[100svh]'} overflow-hidden`}>
        {/* fundal: motiv discret */}
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 50%, #EAC784 1px, transparent 1.5px), radial-gradient(circle at 0 0, #EAC784 1px, transparent 1.5px)',
            backgroundSize: '34px 34px, 34px 34px',
            backgroundPosition: '0 0, 17px 17px',
          }}
        />

        {/* rama aurie a arcadei + imaginea */}
        <motion.div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-b from-[#f5dca6] via-[#EAC784] to-[#c9a361]"
          style={{ clipPath: reduce ? full : clipGold }}
        />
        <motion.div aria-hidden className="absolute inset-0" style={{ clipPath: reduce ? full : clipImg }}>
          {/* stratul pozei acoperă ecranul păstrând proporția 3:2, ca flăcările să stea pe lumânări */}
          <div
            className="absolute left-[calc(50%-max(100vw,150svh)/2)] max-sm:left-[-5svh]"
            style={{
              width: 'max(100vw, 150svh)',
              height: 'max(100svh, 66.667vw)',
              top: 'calc(50% - max(100svh, 66.667vw) / 2)',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/taine/hero.webp" alt="" fetchPriority="high" className="h-full w-full object-cover" />
            <Flacari puncte={FLACARI_HERO} />
          </div>
          <motion.div
            className="absolute inset-0 bg-gradient-to-b from-[#1c0705]/85 via-[#1c0705]/70 to-[#1c0705]/92 sm:via-[#1c0705]/45 sm:to-[#1c0705]/85"
            style={{ opacity: reduce ? 1 : shade }}
          />
        </motion.div>

        {/* titlul */}
        <motion.div
          className="absolute inset-x-0 top-[13%] z-10 px-5 text-center sm:top-[12%]"
          style={{ y: reduce ? 0 : titleY }}
        >
          <p className="whitespace-nowrap font-ceremonial text-[9.5px] uppercase tracking-[0.14em] text-gold min-[400px]:text-[10.5px] sm:text-[12px] sm:tracking-[0.3em]">Parohia Sf. Cuv. Teodora de la Sihla · Botoșani</p>
          <h1 className="mx-auto mt-3 max-w-4xl font-display text-[2.6rem] leading-[1.05] !text-cream drop-shadow-[0_4px_24px_rgba(0,0,0,0.6)] sm:text-6xl md:text-7xl">
            Sfintele Taine <span className="italic text-gold">și slujbe</span>
          </h1>
          <Brau dark className="mt-5" />
        </motion.div>

        {/* textul și butoanele: apar când arcada s-a deschis */}
        <motion.div
          className="absolute inset-x-0 bottom-[15%] z-10 px-5 text-center sm:bottom-[9%]"
          style={reduce ? undefined : { opacity: ctaOpacity, y: ctaY }}
        >
          <p className="mx-auto max-w-xl text-[16px] leading-relaxed text-cream/90 sm:text-lg">
            De la Botez până la Cununie, Biserica ne însoțește în fiecare clipă mare a vieții. Aici găsiți ce trebuie și cum
            vorbiți cu părintele.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={`tel:${tel}`}
              className="inline-flex min-h-[54px] items-center gap-2 rounded-full bg-gradient-to-r from-[#EAC784] via-[#f5dca6] to-[#c9a361] px-7 font-ceremonial text-[13px] uppercase tracking-[0.16em] text-burgundy-dark shadow-[0_18px_40px_-14px_rgba(234,199,132,0.7)]"
            >
              <Phone className="h-5 w-5" /> Sunați la părinte
            </a>
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[50px] items-center gap-2 rounded-full border border-cream/45 bg-black/20 px-6 font-ceremonial text-[12px] uppercase tracking-[0.16em] text-cream backdrop-blur hover:bg-cream hover:text-burgundy"
            >
              <MessageCircle className="h-5 w-5" /> WhatsApp
            </a>
          </div>
        </motion.div>

        {!reduce && (
          <motion.p
            aria-hidden
            style={{ opacity: hint }}
            className="absolute inset-x-0 bottom-6 z-10 flex flex-col items-center gap-1 font-ceremonial text-[11px] uppercase tracking-[0.24em] text-cream"
          >
            Intrați
            <ChevronDown className="h-5 w-5 animate-bounce text-gold" />
          </motion.p>
        )}
      </div>
    </section>
  );
}

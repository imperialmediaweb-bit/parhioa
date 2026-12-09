'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform, useMotionTemplate, useReducedMotion } from 'framer-motion';
import { Phone, MessageCircle, ChevronDown } from 'lucide-react';
import { FloatingEmbers } from '@/components/site/floating-embers';
import { Brau } from '@/components/site/brau';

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
  const zoom = useTransform(scrollYProgress, [0, 1], [1.18, 1]);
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
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <motion.img
            src="/taine/hero.jpg"
            alt=""
            fetchPriority="high"
            className="h-full w-full object-cover"
            style={{ scale: reduce ? 1 : zoom }}
          />
          <motion.div
            className="absolute inset-0 bg-gradient-to-b from-[#1c0705]/80 via-[#1c0705]/45 to-[#1c0705]/85"
            style={{ opacity: reduce ? 1 : shade }}
          />
          <FloatingEmbers density={18} className="absolute inset-0" />
        </motion.div>

        {/* titlul */}
        <motion.div
          className="absolute inset-x-0 top-[13%] z-10 px-5 text-center sm:top-[12%]"
          style={{ y: reduce ? 0 : titleY }}
        >
          <p className="font-ceremonial text-[11px] uppercase tracking-[0.3em] text-gold sm:text-[12px]">Servicii religioase în Botoșani</p>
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

import Link from 'next/link';
import { MapPin, Mail, Phone, User } from 'lucide-react';
import { FacebookIcon, YoutubeIcon } from '@/components/icons/brand';
import { OrthodoxCross } from './cross-divider';
import { EmailLink } from '@/components/site/email-link';
import { CookieSettingsLink } from '@/components/cookie-consent';

const INFO = [
  { label: 'Despre', href: '/despre' },
  { label: 'Misiune', href: '/misiune' },
  { label: 'Cronologie', href: '/cronologie' },
  { label: 'Campanii', href: '/campanii' },
  { label: 'Noutăți', href: '/blog' },
  { label: 'Contact', href: '/contact' },
];

// Only routes that have a real page behind them. "Voluntariat" and
// "Direcționează 20% / Evenimente" land elsewhere or aren't built yet —
// keep the menu honest until those pages exist.
const RESURSE = [
  { label: 'Donează', href: '/donations/strangere-de-fonduri-pentru-construirea-bisericii' },
  { label: 'Redirecționează 3,5%', href: '/redirectioneaza-3-5' },
  { label: 'Sfintele Taine și slujbe', href: '/sfintele-taine' },
  { label: 'Pentru firme (sponsorizare)', href: '/firme' },
  { label: 'Voluntariat', href: '/contact' },
];

const FACEBOOK_URL = process.env.NEXT_PUBLIC_FACEBOOK_URL || 'https://www.facebook.com/profile.php?id=61573108296072';

const YOUTUBE_URL =
  process.env.NEXT_PUBLIC_YOUTUBE_URL || 'https://www.youtube.com/@Sf%C3%A2ntaCuvioas%C4%83TeodoradelaSihla';

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden text-cream/90">
      {/* Deep burgundy → wine gradient — matches the logo, not navy */}
      <div
        className="absolute inset-0 -z-10"
        style={{
          background: 'linear-gradient(180deg, #5a1813 0%, #3d0f0a 70%, #2a0907 100%)',
        }}
      />
      {/* Subtle gold ornamental wash (carved-wood-like) */}
      <div
        className="absolute inset-0 -z-10 opacity-25 mix-blend-overlay pointer-events-none"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence baseFrequency='0.6' numOctaves='2' seed='8'/><feColorMatrix values='0 0 0 0 0.92 0 0 0 0 0.78 0 0 0 0 0.52 0 0 0 0.5 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
        }}
      />

      {/* Top golden edge */}
      <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-transparent via-gold to-transparent z-10" />
      <div className="absolute top-[3px] inset-x-0 h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent z-10" />

      {/* Sacred quote band */}
      <div className="relative border-b border-gold/25 py-12">
        <div className="container max-w-3xl text-center">
          <div className="flex justify-center mb-5">
            <OrthodoxCross height={72} fill="#EAC784" accent="#FBF6EE" />
          </div>
          <p className="font-display text-2xl sm:text-3xl italic text-cream leading-relaxed">
            „Casa Mea, casă de rugăciune se va chema, pentru toate neamurile.”
          </p>
          <p className="mt-4 font-ceremonial uppercase text-xs tracking-[0.28em] text-gold">— Isaia 56:7</p>
        </div>
      </div>

      <div className="relative container py-14 pb-24 lg:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
          {/* About + logo */}
          <div className="space-y-5">
            <FooterLogo />
            <p className="text-[15px] text-cream/80 leading-relaxed max-w-sm font-serif">
              O comunitate creștin-ortodoxă în formare, zidită cu credință, rugăciune și dragoste frățească, sub
              ocrotirea Sfintei Cuvioase Teodora.
            </p>
            <div className="flex gap-2.5 pt-1">
              <SocialLink href={FACEBOOK_URL} label="Facebook" external>
                <FacebookIcon className="h-4 w-4" />
              </SocialLink>
              <SocialLink href={YOUTUBE_URL} label="YouTube" external>
                <YoutubeIcon className="h-4 w-4" />
              </SocialLink>
            </div>
          </div>

          {/* Navigation — single merged column */}
          <div>
            <FooterHeading>Parohia</FooterHeading>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-6">
              {[...INFO, ...RESURSE].map((item) => (
                <FooterLink key={item.href} {...item} />
              ))}
            </ul>
          </div>

          {/* Contact column */}
          <div>
            <FooterHeading>Contact</FooterHeading>
            <div className="space-y-3">
              <ContactRow icon={MapPin}>
                Strada Pacea, Nr. 45B, Botoșani
                <span className="block text-[11px] text-cream/55 italic mt-0.5">
                  Slujbele se țin la Biserica „Buna-Vestire”
                </span>
              </ContactRow>
              <ContactRow icon={Mail}>
                <EmailLink
                  address="contact@parohiasfteodoradelasihla.ro"
                  className="hover:text-gold transition break-all"
                />
              </ContactRow>
              <ContactRow icon={Phone}>
                <a href="tel:+40754857903" className="hover:text-gold transition">
                  +40 754 857 903
                </a>
              </ContactRow>
              <ContactRow icon={User}>Pr. Cătălin Ailenei</ContactRow>
            </div>
            <p className="mt-5 text-xs text-cream/60 flex items-center gap-2">
              <span className="text-gold/80">CIF</span>
              <span className="font-mono text-gold-light/90">48801453</span>
            </p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-gold/20 flex flex-wrap items-center justify-between gap-3 text-xs text-cream/55">
          <span className="flex items-center gap-2">
            <span className="text-gold text-base">☩</span>
            Parohia „Sfânta Cuvioasă Teodora de la Sihla” · {new Date().getFullYear()}
          </span>
          <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
            <Link href="/termeni-si-conditii" className="hover:text-gold transition-colors">
              Termeni și Condiții
            </Link>
            <Link href="/politica-de-confidentialitate" className="hover:text-gold transition-colors">
              Politică de Confidențialitate
            </Link>
            <CookieSettingsLink className="hover:text-gold transition-colors" />
          </div>
        </div>

        {/* Credit */}
        <div className="mt-4 pt-4 border-t border-gold/10 text-center text-[11px] text-cream/45">
          Website creat de{' '}
          <a
            href="https://imperial-media.ro/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gold/80 hover:text-gold transition-colors underline underline-offset-2"
          >
            Imperial Media
          </a>
        </div>
      </div>
    </footer>
  );
}

function FooterLogo() {
  return (
    <Link href="/" className="group inline-flex flex-col gap-3" aria-label="Acasă">
      <img
        src="/brand/sf-teodora-384.webp"
        width={384}
        height={344}
        loading="lazy"
        decoding="async"
        alt="Parohia Sf. Cuvioasă Teodora de la Sihla"
        className="h-28 sm:h-32 w-auto object-contain drop-shadow-[0_4px_20px_rgba(234,199,132,0.35)] transition-transform group-hover:scale-105"
      />
      <div className="leading-[1.1]">
        <p className="font-ecclesia text-[22px] sm:text-[26px] font-bold uppercase tracking-wider text-gold">Parohia</p>
        <p className="font-ecclesia text-[17px] sm:text-[20px] font-bold uppercase tracking-wider text-cream">
          Sf. Cuv. Teodora
        </p>
        <p className="font-ecclesia text-[12px] sm:text-[14px] font-semibold uppercase tracking-[0.18em] text-gold/80">
          de la Sihla · Botoșani
        </p>
      </div>
    </Link>
  );
}

function CrossBullet() {
  return (
    <svg viewBox="0 0 12 12" width="10" height="10" className="text-gold" fill="currentColor" aria-hidden>
      <rect x="5" y="1" width="2" height="10" />
      <rect x="1" y="5" width="10" height="2" />
    </svg>
  );
}

function FooterHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-5">
      <h4 className="font-ceremonial text-sm uppercase tracking-[0.22em] text-gold mb-2">{children}</h4>
      <div className="flex items-center gap-2">
        <span className="h-px w-6 bg-gold" />
        <CrossBullet />
      </div>
    </div>
  );
}

function FooterLink({ label, href }: { label: string; href: string }) {
  return (
    <li>
      <Link
        href={href}
        className="text-[15px] text-cream/80 hover:text-gold transition-colors flex items-center gap-2 group font-serif"
      >
        <span className="text-gold/50 group-hover:text-gold transition-colors text-xs">›</span>
        {label}
      </Link>
    </li>
  );
}

function SocialLink({
  href,
  label,
  children,
  external = false,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      aria-label={label}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/40 text-gold hover:bg-gold hover:text-burgundy-dark transition-all hover:shadow-candlelight"
    >
      {children}
    </a>
  );
}

function ContactRow({
  children,
  icon: Icon,
}: {
  children: React.ReactNode;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex items-start gap-3 text-[15px] text-cream/80 font-serif">
      <Icon className="h-4 w-4 text-gold flex-shrink-0 mt-1" />
      <span className="flex-1">{children}</span>
    </div>
  );
}

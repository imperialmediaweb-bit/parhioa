import type { Metadata, Viewport } from 'next';
import { headers } from 'next/headers';
import { MetaPixel } from '@/components/meta-pixel';
import { CookieConsent } from '@/components/cookie-consent';
import { Lora, Cinzel_Decorative, Marcellus_SC, Cinzel } from 'next/font/google';
import { SiteHeader } from '@/components/site/header';
import { SiteFooter } from '@/components/site/footer';
import { SearchModal } from '@/components/site/search-modal';
import { UtmCapture } from '@/components/site/utm-capture';
import { PwaInstall } from '@/components/site/pwa-install';
import { MobileDonateCta } from '@/components/site/mobile-donate-cta';
import { SmoothScrollProvider } from '@/components/site/smooth-scroll-provider';
import { JsonLd } from '@/components/site/jsonld';
import { SITE_URL, DEFAULT_OG_IMAGE } from '@/lib/site';
import { organizationJsonLd, websiteJsonLd } from '@/lib/jsonld';
import './globals.css';

// Body + most titles — warm, readable serif with italic
const lora = Lora({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-lora',
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
});

// Display — grand ecclesia titles (hero, section h2).
// Cinzel Decorative only ships Latin glyphs, so RO diacritics (Ț Ș Ă Î Â)
// will gracefully fall back to Lora — also a serif, looks fine.
const cinzelDecorative = Cinzel_Decorative({
  subsets: ['latin'],
  variable: '--font-cinzel-decorative',
  weight: ['400', '700', '900'],
  display: 'swap',
});

// Ceremonial — eyebrows, CTAs, inscriptions
const marcellusSC = Marcellus_SC({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-marcellus-sc',
  weight: ['400'],
  display: 'swap',
});

// Nav / labels — classical Roman caps, full diacritic support. Used for the
// top-level menu so Ă/Ș/Ț render at the same height as the other letters,
// which Marcellus SC's small-caps shapes do not.
const cinzel = Cinzel({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-cinzel',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Parohia Sf. Cuvioasă Teodora de la Sihla · Botoșani',
    template: '%s — Parohia Sf. Cuvioasă Teodora de la Sihla',
  },
  description:
    'Comunitate creștin-ortodoxă în formare la Botoșani, sub ocrotirea Sfintei Cuvioase Teodora de la Sihla. Slujbe, mărturii și lucrarea de zidire a bisericii.',
  applicationName: 'Parohia Sf. Teodora',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Sf. Teodora',
  },
  alternates: { canonical: '/' },
  keywords: [
    'Parohia Sf. Teodora Botoșani',
    'biserică ortodoxă Botoșani',
    'construire biserică Botoșani',
    'donație biserică',
    'devino ctitor',
    'pomelnic online',
    'acatist online',
    'program liturgic Botoșani',
    'Sfânta Cuvioasă Teodora de la Sihla',
    'redirecționează 3,5% impozit biserică',
    'pr. Cătălin Ailenei',
  ],
  openGraph: {
    type: 'website',
    locale: 'ro_RO',
    url: SITE_URL,
    siteName: 'Parohia Sf. Cuvioasă Teodora de la Sihla',
    title: 'Parohia Sf. Cuvioasă Teodora de la Sihla · Botoșani',
    description: 'Vino să te rogi cu noi și să fii parte din zidirea unei biserici sub ocrotirea Cuvioasei Teodora.',
    images: [{ url: DEFAULT_OG_IMAGE, width: 512, height: 512, alt: 'Sfânta Cuvioasă Teodora de la Sihla' }],
  },
  twitter: { card: 'summary_large_image', images: [DEFAULT_OG_IMAGE] },
  formatDetection: { telephone: false, email: false, address: false },
  icons: {
    icon: [
      { url: '/icons/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/icons/icon-192.png',
    apple: '/icons/apple-touch-icon.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#5a1813',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  return (
    <html
      lang="ro"
      className={`${lora.variable} ${cinzelDecorative.variable} ${marcellusSC.variable} ${cinzel.variable}`}
    >
      <body>
        <JsonLd data={[organizationJsonLd(), websiteJsonLd()]} />
        <SmoothScrollProvider />
        <SiteHeader />
        <SearchModal />
        <UtmCapture />
        <main className="min-h-[60vh]">{children}</main>
        <SiteFooter />
        <MobileDonateCta />
        <PwaInstall />
        <MetaPixel nonce={nonce} />
        <CookieConsent />
      </body>
    </html>
  );
}

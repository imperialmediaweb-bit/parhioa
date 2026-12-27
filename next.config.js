/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  compress: true,
  productionBrowserSourceMaps: false,
  poweredByHeader: false,
  // Render metadata in <head> for every client (not only known crawlers), so
  // social previews and auditing tools always see the full tags.
  htmlLimitedBots: /.*/,
  experimental: {
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },
  // Site-ul nu folosește next/image: optimizatorul de imagini rămâne oprit (fără endpoint /_next/image).
  images: { unoptimized: true },

  async headers() {
    const security = [
      { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), geolocation=(), payment=(), usb=(), microphone=(self)' },
      { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
      { key: 'X-DNS-Prefetch-Control', value: 'on' },
    ];
    return [
      { source: '/:path*', headers: security },
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      { source: '/api/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] },
      // Phones must see a new service worker right away, not after an edge cache expires.
      { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
      {
        source: '/:file(formular-230-2026.pdf|formular-230.pdf)',
        headers: [
          {
            key: 'Content-Disposition',
            value: 'attachment; filename="Formular-230-2026-Parohia-Sf-Teodora-de-la-Sihla.pdf"',
          },
        ],
      },
    ];
  },

  // ===== Preserve all WordPress URLs (301 redirects) =====
  async redirects() {
    return [
      // 03.12.2026 — adrese simple pentru contractul de sponsorizare (reclama pentru firme).
      // Redirect, nu rewrite: ruta modelului e cache-uită și pierdea ?format la rescriere.
      { source: '/firme/contract.pdf', destination: '/api/firme/model?format=pdf', permanent: false },
      { source: '/firme/contract.docx', destination: '/api/firme/model?format=docx', permanent: false },
      // Trailing-slash variants of the old WP URLs
      { source: '/about/', destination: '/despre', permanent: true },
      { source: '/about', destination: '/despre', permanent: true },

      { source: '/redirectioneaza-35/', destination: '/redirectioneaza-3-5', permanent: true },
      { source: '/redirectioneaza-35', destination: '/redirectioneaza-3-5', permanent: true },

      // /directioneaza-20 doesn't exist yet (corporate 20% form). Route any
      // legacy WP misspellings to the contact page so firms reach us anyway.
      { source: '/directioneza-20/', destination: '/contact', permanent: false },
      { source: '/directioneza-20', destination: '/contact', permanent: false },
      { source: '/directioneaza-20/', destination: '/contact', permanent: false },
      { source: '/directioneaza-20', destination: '/contact', permanent: false },

      // No standalone /voluntariat page; volunteering = contact the parish.
      { source: '/volunariat/', destination: '/contact', permanent: false },
      { source: '/volunariat', destination: '/contact', permanent: false },
      { source: '/voluntariat/', destination: '/contact', permanent: false },
      { source: '/voluntariat', destination: '/contact', permanent: false },

      // /evenimente isn't a separate page; we surface events on /blog and
      // the homepage news ticker.
      { source: '/evenimente/', destination: '/blog', permanent: false },
      { source: '/evenimente', destination: '/blog', permanent: false },

      // Donations / campaigns
      { source: '/donations/', destination: '/campanii', permanent: true },
      { source: '/campanii/', destination: '/campanii', permanent: true },

      // Generic trailing slashes — keep at the end so they don't shadow specific ones
      { source: '/despre/', destination: '/despre', permanent: true },
      { source: '/misiune/', destination: '/misiune', permanent: true },
      { source: '/contact/', destination: '/contact', permanent: true },
      { source: '/blog/', destination: '/blog', permanent: true },
      { source: '/redirectioneaza-3-5/', destination: '/redirectioneaza-3-5', permanent: true },
    ];
  },
};

module.exports = nextConfig;

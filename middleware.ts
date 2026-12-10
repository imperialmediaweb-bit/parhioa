import { NextResponse, type NextRequest } from 'next/server';

/**
 * Content-Security-Policy cu nonce per cerere.
 * Next.js preia nonce-ul din headerul CSP al cererii și îl pune pe scripturile proprii;
 * 'strict-dynamic' permite scripturile încărcate de acestea (ex. pixelul Meta).
 */
const R2 = 'https://pub-49f4280024fa4ca2b8a4f6323442efe8.r2.dev';

function contentSecurityPolicy(nonce: string): string {
  const isDev = process.env.NODE_ENV !== 'production';
  return [
    `default-src 'self'`,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ''}`,
    `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' data: blob: https://res.cloudinary.com ${R2} https://i.ytimg.com https://www.facebook.com https://*.fbcdn.net`,
    `media-src 'self' blob: ${R2} https://res.cloudinary.com`,
    `font-src 'self' data:`,
    `connect-src 'self' https://www.facebook.com https://connect.facebook.net`,
    `frame-src https://www.youtube-nocookie.com https://www.youtube.com https://www.google.com`,
    `worker-src 'self' blob:`,
    `manifest-src 'self'`,
    `object-src 'none'`,
    `base-uri 'self'`,
    `form-action 'self'`,
    `frame-ancestors 'none'`,
    'upgrade-insecure-requests',
  ].join('; ');
}

export function middleware(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID());
  const csp = contentSecurityPolicy(nonce);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set('Content-Security-Policy', csp);
  // Proxy-urile (Cloudflare) nu au voie să rescrie HTML-ul: ar strica hidratarea React și CSP-ul.
  response.headers.set('Cache-Control', 'private, no-cache, no-store, max-age=0, must-revalidate, no-transform');
  return response;
}

export const config = {
  matcher: [
    {
      // Doar paginile HTML: fără API, fișiere statice și cereri de prefetch.
      source:
        '/((?!api|_next/static|_next/image|favicon\\.ico|icons/|sw\\.js|manifest\\.webmanifest|robots\\.txt|sitemap\\.xml|\\.well-known/|.*\\.(?:png|jpe?g|webp|gif|svg|ico|mp4|webm|pdf|docx|txt|xml|json|js|css|woff2?|hdr)$).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};

/**
 * Single source of truth for the site's public URL.
 *
 * Used by metadata (OG tags, canonical links), the sitemap, robots.txt and
 * transactional emails. Set NEXT_PUBLIC_SITE_URL in Railway → Variables once
 * the real domain is live; until then it falls back to the canonical domain.
 *
 * Always returned WITHOUT a trailing slash so callers can safely do
 * `${SITE_URL}/path`.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://parohiasfteodoradelasihla.ro').replace(
  /\/+$/,
  '',
);

/** Build an absolute URL from a site-relative path. */
export function absoluteUrl(path = '/'): string {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Default social-share image (1200×630): church render with the parish patron icon. */
export const DEFAULT_OG_IMAGE = '/og/parohia.jpg';
export const DEFAULT_OG = {
  url: DEFAULT_OG_IMAGE,
  width: 1200,
  height: 630,
  alt: 'Parohia Sfânta Cuvioasă Teodora de la Sihla, Botoșani',
};

/**
 * Build per-page metadata with a unique description that also flows into
 * og:description and twitter:description, plus a canonical URL. Keeps every
 * page's SEO description distinct instead of inheriting the site default.
 */
export function pageMetadata(opts: { title?: string; description: string; path: string }): import('next').Metadata {
  const { title, description, path } = opts;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      locale: 'ro_RO',
      siteName: 'Parohia Sf. Cuvioasă Teodora de la Sihla',
      ...(title ? { title: `${title} · Parohia Sf. Teodora de la Sihla` } : {}),
      description,
      url: absoluteUrl(path),
      images: [DEFAULT_OG],
    },
    twitter: { card: 'summary_large_image', description, images: [DEFAULT_OG_IMAGE] },
  };
}

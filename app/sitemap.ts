import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';
import { CAMPAIGNS } from '@/lib/campaigns';
import { PLACEHOLDER_POSTS } from '@/lib/placeholder-posts';
import { absoluteUrl } from '@/lib/site';

export const revalidate = 3600; // refresh hourly

/**
 * Date the evergreen pages (despre, misiune, contact…) were last reviewed.
 * Bump it when their copy actually changes, so <lastmod> stays honest instead
 * of claiming a change on every build.
 */
const CONTENT_REVIEWED = new Date('2026-11-28T00:00:00Z');

type Freq = MetadataRoute.Sitemap[number]['changeFrequency'];

/** Evergreen routes — their lastmod tracks CONTENT_REVIEWED, not the build. */
const EVERGREEN_ROUTES: Array<{ path: string; priority: number; changeFreq: Freq }> = [
  { path: '/despre', priority: 0.7, changeFreq: 'monthly' },
  { path: '/misiune', priority: 0.6, changeFreq: 'monthly' },
  { path: '/ajunul', priority: 0.8, changeFreq: 'weekly' },
  { path: '/cronologie', priority: 0.5, changeFreq: 'monthly' },
  { path: '/contact', priority: 0.6, changeFreq: 'yearly' },
  { path: '/instaleaza', priority: 0.4, changeFreq: 'yearly' },
  { path: '/redirectioneaza-3-5', priority: 0.5, changeFreq: 'yearly' },
  { path: '/formular-230', priority: 0.5, changeFreq: 'yearly' },
  { path: '/firme', priority: 0.8, changeFreq: 'monthly' },
  { path: '/sfintele-taine', priority: 0.8, changeFreq: 'monthly' },
  { path: '/sfintele-taine/botez', priority: 0.7, changeFreq: 'monthly' },
  { path: '/sfintele-taine/cununie', priority: 0.7, changeFreq: 'monthly' },
  { path: '/sfintele-taine/spovedanie', priority: 0.7, changeFreq: 'monthly' },
  { path: '/sfintele-taine/maslu', priority: 0.7, changeFreq: 'monthly' },
  { path: '/sfintele-taine/parastase', priority: 0.7, changeFreq: 'monthly' },
  { path: '/sfintele-taine/inmormantare', priority: 0.7, changeFreq: 'monthly' },
  { path: '/sfintele-taine/sfestanie', priority: 0.7, changeFreq: 'monthly' },
  { path: '/termeni-si-conditii', priority: 0.2, changeFreq: 'yearly' },
  { path: '/politica-de-confidentialitate', priority: 0.2, changeFreq: 'yearly' },
];

/** Pages whose content tracks live data (posts/campaigns) — lastmod = freshest content. */
const DYNAMIC_ROUTES: Array<{ path: string; priority: number; changeFreq: Freq }> = [
  { path: '/', priority: 1.0, changeFreq: 'daily' },
  { path: '/blog', priority: 0.8, changeFreq: 'daily' },
  { path: '/campanii', priority: 0.8, changeFreq: 'weekly' },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Freshest published-post date drives the lastmod of the content-tracking
  // pages; fall back to the review date if the DB is unreachable.
  let latestContent = CONTENT_REVIEWED;
  let postEntries: MetadataRoute.Sitemap = [];
  try {
    const posts = await prisma.post.findMany({
      where: { status: 'publish' },
      select: { slug: true, updatedAt: true, publishedAt: true },
      orderBy: { publishedAt: 'desc' },
      take: 2000,
    });
    postEntries = posts.map((p) => ({
      url: absoluteUrl(`/blog/${p.slug}`),
      lastModified: p.updatedAt || p.publishedAt || CONTENT_REVIEWED,
      changeFrequency: 'monthly' as Freq,
      priority: 0.6,
    }));
    const newest = posts
      .map((p) => p.updatedAt || p.publishedAt)
      .filter(Boolean)
      .sort((a, b) => +new Date(b as Date) - +new Date(a as Date))[0];
    if (newest) latestContent = new Date(newest);
  } catch {
    postEntries = PLACEHOLDER_POSTS.map((p) => ({
      url: absoluteUrl(`/blog/${p.slug}`),
      lastModified: p.publishedAt ?? CONTENT_REVIEWED,
      changeFrequency: 'monthly' as Freq,
      priority: 0.6,
    }));
  }

  const dynamicEntries: MetadataRoute.Sitemap = DYNAMIC_ROUTES.map((r) => ({
    url: absoluteUrl(r.path),
    lastModified: latestContent,
    changeFrequency: r.changeFreq,
    priority: r.priority,
  }));

  const evergreenEntries: MetadataRoute.Sitemap = EVERGREEN_ROUTES.map((r) => ({
    url: absoluteUrl(r.path),
    lastModified: CONTENT_REVIEWED,
    changeFrequency: r.changeFreq,
    priority: r.priority,
  }));

  const campaignEntries: MetadataRoute.Sitemap = CAMPAIGNS.map((c) => ({
    url: absoluteUrl(`/donations/${c.slug}`),
    lastModified: latestContent,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  return [...dynamicEntries, ...evergreenEntries, ...campaignEntries, ...postEntries];
}

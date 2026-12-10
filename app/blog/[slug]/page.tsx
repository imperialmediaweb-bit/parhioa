import { notFound } from 'next/navigation';
import { FirmeBanner } from '@/components/site/firme-banner';
import type { Metadata } from 'next';
import { prisma } from '../../../lib/prisma';
import { Hero } from '../../../components/site/hero';
import { Badge } from '../../../components/ui/badge';
import { formatDateRo, stripEmoji } from '../../../lib/utils';
import { PLACEHOLDER_POSTS } from '../../../lib/placeholder-posts';
import { sanitizePostHtml } from '@/lib/sanitize';
import { cld, cldAll } from '@/lib/img';
import { gasesteArticolStatic } from '@/lib/articole-statice';
import { DEFAULT_OG_IMAGE } from '@/lib/site';
import { blogPostingJsonLd, breadcrumbJsonLd } from '@/lib/jsonld';
import { JsonLd } from '@/components/site/jsonld';

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

async function getPost(slug: string) {
  try {
    const dbPost = await prisma.post.findUnique({
      where: { slug },
      include: { featured: true, categories: true, tags: true },
    });
    if (dbPost && dbPost.status === 'publish') return dbPost;
  } catch {
    // ignore
  }

  // Our own editorial articles (written in code, always available).
  const articol = gasesteArticolStatic(slug);
  if (articol) {
    return {
      id: articol.slug,
      slug: articol.slug,
      status: 'publish' as const,
      title: articol.title,
      excerpt: articol.excerpt,
      publishedAt: articol.publishedAt,
      content: articol.contentHtml,
      featured: { url: articol.featuredUrl, alt: articol.featuredAlt },
      categories: [{ name: articol.category, slug: articol.category.toLowerCase() }],
      tags: [] as Array<{ name: string; slug: string }>,
    };
  }

  const fallback = PLACEHOLDER_POSTS.find((p) => p.slug === slug);
  if (!fallback) return null;

  return {
    id: fallback.slug,
    slug: fallback.slug,
    status: 'publish' as const,
    title: fallback.title,
    excerpt: fallback.excerpt,
    publishedAt: fallback.publishedAt,
    content: `<p class="lead">${fallback.excerpt}</p><p>Articolul integral este disponibil pe site-ul oficial al parohiei: <a href="https://www.parohiasfteodoradelasihla.ro/${fallback.slug}/" target="_blank" rel="noopener" class="text-burgundy underline">citește mai departe</a>.</p>`,
    featured: { url: fallback.featuredUrl, alt: fallback.title },
    categories: [{ name: fallback.category, slug: fallback.category.toLowerCase() }],
    tags: [] as Array<{ name: string; slug: string }>,
    _placeholder: true,
  };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const post = await getPost(params.slug);
  if (!post) return { title: 'Articol negăsit', robots: { index: false } };

  const url = `/blog/${post.slug}`;
  const title = stripEmoji(post.title);
  const description = stripEmoji(post.excerpt) || undefined;
  const image = post.featured?.url ? cld(post.featured.url) : DEFAULT_OG_IMAGE;
  const publishedTime =
    post.publishedAt instanceof Date
      ? post.publishedAt.toISOString()
      : post.publishedAt || undefined;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      url,
      title,
      description,
      publishedTime,
      images: [{ url: image, alt: post.featured?.alt || title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

export default async function PostPage(props: Props) {
  const params = await props.params;
  const post = await getPost(params.slug);
  if (!post) notFound();

  const cleanTitle = stripEmoji(post.title);

  return (
    <>
      <JsonLd
        data={[
          blogPostingJsonLd({
            slug: post.slug,
            title: cleanTitle,
            excerpt: stripEmoji(post.excerpt),
            publishedAt: post.publishedAt,
            updatedAt: (post as any).updatedAt ?? null,
            imageUrl: post.featured?.url ?? null,
          }),
          breadcrumbJsonLd([
            { name: 'Acasă', path: '/' },
            { name: 'Blog', path: '/blog' },
            { name: cleanTitle, path: `/blog/${post.slug}` },
          ]),
        ]}
      />
      <Hero
        title={cleanTitle}
        subtitle={post.publishedAt ? formatDateRo(post.publishedAt) : undefined}
        breadcrumb={[
          { label: 'Acasă', href: '/' },
          { label: 'Blog', href: '/blog' },
          { label: cleanTitle },
        ]}
      />
      <article className="container py-16 max-w-3xl">
        {post.featured?.url && (
          <img
            src={cld(post.featured.url)}
            alt={post.featured.alt || cleanTitle}
            className="rounded-2xl w-full max-h-[480px] object-cover mb-10 shadow-sm"
          />
        )}
        {/* Sanitize on render too — defense in depth in case a legacy
            WordPress-imported post has dangerous HTML the save handler
            never sanitized. */}
        <div
          className="wp-content"
          dangerouslySetInnerHTML={{ __html: stripEmoji(cldAll(sanitizePostHtml(post.content))) }}
        />
        {post.categories.length > 0 && (
          <div className="mt-10 pt-6 border-t border-border flex flex-wrap items-center gap-2">
            <span className="text-sm text-ink-muted mr-2">Categorii:</span>
            {post.categories.map((c) => (
              <Badge key={c.slug} variant="secondary" className="font-serif italic">
                {c.name}
              </Badge>
            ))}
          </div>
        )}
      </article>
      <FirmeBanner compact />
    </>
  );
}

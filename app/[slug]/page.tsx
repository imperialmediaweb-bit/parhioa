import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { prisma } from '../../lib/prisma';
import { Hero } from '../../components/site/hero';
import { sanitizePostHtml } from '@/lib/sanitize';
import { cld, cldAll } from '@/lib/img';

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

const RESERVED = new Set([
  'blog',
  'api',
  '_next',
  'favicon.ico',
  'admin',
  'donations',
  'despre',
  'misiune',
  'campanii',
  'contact',
  'doneaza',
  'redirectioneaza-3-5',
]);

async function getPage(slug: string) {
  try {
    return await prisma.page.findUnique({
      where: { slug },
      include: { featured: true },
    });
  } catch {
    return null;
  }
}

async function postExists(slug: string) {
  try {
    const found = await prisma.post.findUnique({
      where: { slug },
      select: { id: true, status: true },
    });
    return found && found.status === 'publish';
  } catch {
    return false;
  }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  if (RESERVED.has(params.slug)) return {};
  const page = await getPage(params.slug);
  if (!page) return { title: 'Pagină negăsită' };
  return { title: page.title, description: page.excerpt || undefined };
}

export default async function DynamicPage(props: Props) {
  const params = await props.params;
  if (RESERVED.has(params.slug)) notFound();

  // If a Page exists for this slug, render it.
  const page = await getPage(params.slug);
  if (page && page.status === 'publish') {
    return (
      <>
        <Hero
          title={page.title}
          subtitle={page.excerpt || undefined}
          breadcrumb={[{ label: 'Acasă', href: '/' }, { label: page.title }]}
        />
        <article className="container py-16 max-w-3xl">
          {page.featured?.url && (
            <img
              src={cld(page.featured.url)}
              alt={page.featured.alt || page.title}
              className="rounded-2xl w-full max-h-[480px] object-cover mb-10 shadow-sm"
            />
          )}
          <div
            className="wp-content"
            dangerouslySetInnerHTML={{ __html: cldAll(sanitizePostHtml(page.content)) }}
          />
        </article>
      </>
    );
  }

  // Else, if a Post lives at this slug (legacy WP root-level post URLs),
  // redirect to /blog/<slug> so all old links keep working.
  if (await postExists(params.slug)) {
    redirect(`/blog/${params.slug}`);
  }

  notFound();
}

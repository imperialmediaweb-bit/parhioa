import { NextRequest, NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import { prisma } from '@/lib/prisma';
import { submitToIndexNow } from '@/lib/indexnow';
import { CAMPAIGNS } from '@/lib/campaigns';

export const dynamic = 'force-dynamic';

/**
 * Trimite manual (sau dintr-un cron) URL-uri la IndexNow / Bing.
 * Protejat: Authorization: Bearer <CRON_SECRET>. Fără CRON_SECRET → închis.
 *
 *   POST /api/indexnow                 → paginile principale + ultimele 50 de articole
 *   POST /api/indexnow {"paths":[...]} → doar căile date (ex. "/blog/slug")
 */
function authorized(req: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get('authorization') || '';
  if (!secret) return false;
  const a = Buffer.from(auth);
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ error: 'Acces refuzat' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  let paths: string[] = Array.isArray(body?.paths)
    ? body.paths.filter((p: unknown): p is string => typeof p === 'string').slice(0, 1000)
    : [];

  if (!paths.length) {
    const posts = await prisma.post.findMany({
      where: { status: 'publish' },
      select: { slug: true },
      orderBy: { publishedAt: 'desc' },
      take: 50,
    });
    paths = [
      '/', '/blog', '/doneaza', '/campanii', '/despre', '/contact', '/evenimente', '/llms.txt',
      ...CAMPAIGNS.map((c) => `/donations/${c.slug}`),
      ...posts.map((p) => `/blog/${p.slug}`),
    ];
  }

  const result = await submitToIndexNow(paths);
  return NextResponse.json(result, { status: result.ok ? 200 : 502 });
}

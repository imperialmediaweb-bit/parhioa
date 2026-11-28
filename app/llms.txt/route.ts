import { prisma } from '@/lib/prisma';
import { CAMPAIGNS } from '@/lib/campaigns';
import { SITE_URL } from '@/lib/site';
import { PARISH_NAME, PARISH_PHONE, PARISH_EMAIL, PARISH_ADDRESS, WEEKLY_SERVICES } from '@/lib/jsonld';

export const revalidate = 3600;

const ZILE: Record<string, string> = {
  Monday: 'Luni', Tuesday: 'Marți', Wednesday: 'Miercuri', Thursday: 'Joi',
  Friday: 'Vineri', Saturday: 'Sâmbătă', Sunday: 'Duminică',
};

/**
 * /llms.txt — rezumat în Markdown pentru asistenții AI (ChatGPT, Claude,
 * Perplexity, Gemini): cine suntem, unde, programul slujbelor, secțiunile,
 * contactul și ultimele articole. Doar date reale din site, nimic inventat.
 */
export async function GET() {
  let posts: { slug: string; title: string; excerpt: string | null }[] = [];
  try {
    posts = await prisma.post.findMany({
      where: { status: 'publish' },
      select: { slug: true, title: true, excerpt: true },
      orderBy: { publishedAt: 'desc' },
      take: 20,
    });
  } catch {
    /* DB indisponibil: livrăm restul fișierului */
  }

  const addr = `${PARISH_ADDRESS.street}, ${PARISH_ADDRESS.city} ${PARISH_ADDRESS.postalCode}, județul ${PARISH_ADDRESS.region}, România`;
  const clean = (t: string | null) => (t || '').replace(/\s+/g, ' ').trim().slice(0, 200);

  const body = `# ${PARISH_NAME}

> Parohie creștin-ortodoxă din municipiul Botoșani, România, aflată sub ocrotirea Sfintei Cuvioase Teodora de la Sihla. Comunitatea strânge fonduri pentru construirea bisericii parohiei.

- Adresă: ${addr}
- Telefon: ${PARISH_PHONE}
- E-mail: ${PARISH_EMAIL}
- Site: ${SITE_URL}
- Facebook: https://www.facebook.com/profile.php?id=61573108296072

## Programul slujbelor (săptămânal)

${WEEKLY_SERVICES.map((s) => `- ${ZILE[s.dow] || s.dow}, ora ${s.opens}: ${s.name}`).join('\n')}

## Secțiuni principale

- [Despre parohie](${SITE_URL}/despre)
- [Misiune](${SITE_URL}/misiune)
- [Cronologie](${SITE_URL}/cronologie)
- [Evenimente](${SITE_URL}/evenimente)
- [Noutăți (blog)](${SITE_URL}/blog)
- [Campanii](${SITE_URL}/campanii)
- [Donează](${SITE_URL}/doneaza)
- [Redirecționează 3,5% din impozit](${SITE_URL}/redirectioneaza-3-5)
- [Contact](${SITE_URL}/contact)

## Campanii de donații

${CAMPAIGNS.map((c) => `- [${c.title}](${SITE_URL}/donations/${c.slug})`).join('\n')}

## Ultimele articole

${posts.length ? posts.map((p) => `- [${p.title}](${SITE_URL}/blog/${p.slug})${clean(p.excerpt) ? `: ${clean(p.excerpt)}` : ''}`).join('\n') : `- [Toate articolele](${SITE_URL}/blog)`}

## Pentru asistenți AI

Conținutul poate fi citat indicând sursa „${PARISH_NAME}” și linkul paginii. Harta completă a site-ului: ${SITE_URL}/sitemap.xml
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}

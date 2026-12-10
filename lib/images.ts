import { cache } from 'react';
import { prisma } from './prisma';
import { cld } from './img';

const WP_BASE = 'https://pub-49f4280024fa4ca2b8a4f6323442efe8.r2.dev/wp-content/uploads';

type ImageEntry = {
  /** All fragments are tried in order; first DB hit wins. */
  matches: string[];
  fallback: string;
};

/**
 * Image map extracted directly from the live site's HTML — exact filenames,
 * not guesses. Each key has multiple match fragments because WordPress
 * sometimes appends -2, -3 to slugs.
 */
const IMAGE_MAP = {
  // ===== Hero slider (exact images from live elementskit-advanced-slider) =====
  heroSlide1: {
    matches: ['image-9-1', 'image-9'],
    fallback: 'https://pub-49f4280024fa4ca2b8a4f6323442efe8.r2.dev/parhioa/wp-28264.png',
  },
  heroSlide2: {
    matches: ['image-8', '2025/07/image-8'],
    fallback: 'https://pub-49f4280024fa4ca2b8a4f6323442efe8.r2.dev/parhioa/wp-28263.jpg',
  },

  // ===== Section: Părintele Cătălin Ailenei =====
  priestPortrait: {
    matches: ['catalin-ailenei'],
    fallback: `${WP_BASE}/2025/06/Catalin-Ailenei.webp`,
  },

  // ===== Section: Sub ocrotirea Sf. Teodora =====
  parishLogoBotosani: {
    matches: ['parohia-sfanta-cuvioasa-teodora-de-la-sihla-botosani'],
    fallback: `${WP_BASE}/2025/06/Parohia-Sfanta-Cuvioasa-Teodora-de-la-Sihla-Botosani.webp`,
  },

  // ===== Section: Fii ctitor al unei lucrări sfinte (REAL parish icon) =====
  parishIcon: {
    // No DB lookup — pin to the Cloudinary image the user wants used for the parish icon.
    matches: ['__never_match__'],
    fallback: 'https://pub-49f4280024fa4ca2b8a4f6323442efe8.r2.dev/sf_theodora_de_la_sihla_ri9rz2.png',
  },

  // ===== Section: Fii ctitor — community photo =====
  ctitorPhoto: {
    matches: ['__never_match__'],
    fallback: 'https://pub-49f4280024fa4ca2b8a4f6323442efe8.r2.dev/parhioa/wp-27849.webp',
  },

  // ===== Header / general logo =====
  parishLogo: {
    matches: ['parohia-sfanta-cuvioasa-teodora-de-la-sihla.png', '2024/03/parohia-sfanta'],
    fallback: `${WP_BASE}/2024/03/Parohia-Sfanta-Cuvioasa-Teodora-de-la-Sihla.png`,
  },

  // ===== Campaign poster (Devino ctitor) =====
  campaignPoster: {
    matches: ['whatsapp-image-2025-11-03', '15-27-15', '15_27_15'],
    fallback: `${WP_BASE}/2025/06/WhatsApp-Image-2025-11-03-at-15.27.15.jpeg`,
  },

  // ===== Architectural rendering of the future church (church progress visualization) =====
  churchRendering: {
    matches: ['wp-28263'],
    fallback: 'https://pub-49f4280024fa4ca2b8a4f6323442efe8.r2.dev/parhioa/wp-28263.jpg',
  },

  // ===== Video section background (Împreună întru Hristos) =====
  videoSectionBg: {
    matches: ['image-5-picsart', 'picsart-aiimageenhancer', 'image-5-'],
    fallback: 'https://pub-49f4280024fa4ca2b8a4f6323442efe8.r2.dev/parhioa/wp-28264.png',
  },

  // ===== Newsletter background =====
  newsletterBg: {
    matches: ['image-6.webp', '2025/06/image-6'],
    fallback: 'https://pub-49f4280024fa4ca2b8a4f6323442efe8.r2.dev/parhioa/wp-28264.png',
  },

  // ===== Background for redirect-3-5 hero =====
  redirectHeroBg: {
    matches: ['image-7.webp', '2025/06/image-7'],
    fallback: 'https://pub-49f4280024fa4ca2b8a4f6323442efe8.r2.dev/parhioa/wp-28263.jpg',
  },

  // ===== Donate section: 4 small icon images (left grid) =====
  iconBox1: {
    matches: ['screenshot_73'],
    fallback: `${WP_BASE}/2025/06/Screenshot_73.webp`,
  },
  iconBox2: {
    matches: ['screenshot_300', '2025/10/screenshot_300'],
    fallback: `${WP_BASE}/2025/10/Screenshot_300.png`,
  },
  iconBox3: {
    matches: ['screenshot_60-2', 'screenshot_60'],
    fallback: `${WP_BASE}/2025/06/Screenshot_60-2.webp`,
  },
  iconBox4: {
    matches: ['liturghie-2', 'liturghie'],
    fallback: `${WP_BASE}/2025/06/liturghie-2.webp`,
  },

  // ===== Other useful images (preserved from earlier extraction) =====
  iconTeodora: {
    matches: ['screenshot_80', 'screenshot_82'],
    fallback: 'https://pub-49f4280024fa4ca2b8a4f6323442efe8.r2.dev/sf_theodora_de_la_sihla_ri9rz2.png',
  },
  redirectChurch: {
    matches: ['screenshot_59'],
    fallback: 'https://pub-49f4280024fa4ca2b8a4f6323442efe8.r2.dev/parhioa/wp-28263.jpg',
  },
  redirectForm: {
    matches: ['screenshot_77'],
    fallback: 'https://pub-49f4280024fa4ca2b8a4f6323442efe8.r2.dev/wp-content/uploads/2025/10/Screenshot_300.png',
  },
  donationFamily: {
    matches: ['400455773'],
    fallback:
      'https://pub-49f4280024fa4ca2b8a4f6323442efe8.r2.dev/wp-content/uploads/2025/10/560667523_122224079870091213_5138230694830966099_n.jpg',
  },

  // ===== Legacy aliases (so older pages don't break) =====
  handsBranch: {
    matches: ['__never_match__'],
    fallback: 'https://pub-49f4280024fa4ca2b8a4f6323442efe8.r2.dev/parhioa/wp-28191.webp',
  },
  liturghie: {
    matches: ['__never_match__'],
    fallback: 'https://pub-49f4280024fa4ca2b8a4f6323442efe8.r2.dev/parhioa/wp-28259.png',
  },
  iconTeodora2: {
    matches: ['screenshot_82'],
    fallback: `${WP_BASE}/2025/06/Screenshot_82-1.webp`,
  },
  handsChurch: {
    matches: ['__never_match__'],
    fallback: 'https://pub-49f4280024fa4ca2b8a4f6323442efe8.r2.dev/parhioa/wp-28305.jpg',
  },
  priestPraying: {
    matches: ['jun-19-2025-05_37_02', '05_37_02'],
    fallback: 'https://pub-49f4280024fa4ca2b8a4f6323442efe8.r2.dev/wp-content/uploads/2025/06/Catalin-Ailenei.webp',
  },
} satisfies Record<string, ImageEntry>;

export type ImageKey = keyof typeof IMAGE_MAP;

export const getImages = cache(async (): Promise<Record<ImageKey, string>> => {
  const result = Object.fromEntries(Object.entries(IMAGE_MAP).map(([key, entry]) => [key, entry.fallback])) as Record<
    ImageKey,
    string
  >;

  try {
    const allFragments = Array.from(
      new Set(Object.values(IMAGE_MAP).flatMap((e) => e.matches.map((m) => m.toLowerCase()))),
    );

    const media = await prisma.media.findMany({
      where: {
        OR: allFragments.flatMap((f) => [
          { filename: { contains: f, mode: 'insensitive' as const } },
          { wpUrl: { contains: f, mode: 'insensitive' as const } },
          { url: { contains: f, mode: 'insensitive' as const } },
        ]),
      },
      select: { filename: true, url: true, wpUrl: true },
    });

    for (const [key, entry] of Object.entries(IMAGE_MAP) as [ImageKey, ImageEntry][]) {
      for (const fragment of entry.matches) {
        const f = fragment.toLowerCase();
        const hit = media.find((m) => {
          const fn = (m.filename || '').toLowerCase();
          const wpu = (m.wpUrl || '').toLowerCase();
          const u = (m.url || '').toLowerCase();
          return fn.includes(f) || wpu.includes(f) || u.includes(f);
        });
        if (hit?.url) {
          result[key] = hit.url;
          break;
        }
      }
    }
  } catch {
    // Fall back to WP URLs (already in result).
  }

  // Rewrite every Cloudinary (dghmoelly) URL — from the DB or a hardcoded
  // fallback — to its R2 equivalent, since Cloudinary no longer serves them.
  for (const key of Object.keys(result) as ImageKey[]) {
    result[key] = cld(result[key]);
  }

  return result;
});

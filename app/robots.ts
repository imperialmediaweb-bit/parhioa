import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/site';

/**
 * robots.txt — totul public e deschis motoarelor de căutare ȘI asistenților AI
 * (ChatGPT, Claude, Perplexity, Gemini, Copilot/Bing), ca parohia să poată fi
 * găsită și citată. Rămân închise doar panoul de admin, API-ul și pagina de
 * după plată.
 *
 * Atenție: dacă în Cloudflare e pornit „AI Crawl Control → Manage robots.txt”,
 * Cloudflare ADAUGĂ deasupra acestui fișier reguli care blochează roboții AI.
 */
const PRIVATE = ['/admin', '/api', '/doneaza/multumim'];

const AI_AND_SEARCH_BOTS = [
  'Googlebot', 'Bingbot', 'Google-Extended',
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User',
  'PerplexityBot', 'Perplexity-User',
  'Applebot', 'Applebot-Extended', 'DuckDuckBot', 'YandexBot',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      ...AI_AND_SEARCH_BOTS.map((userAgent) => ({ userAgent, allow: '/', disallow: PRIVATE })),
      { userAgent: '*', allow: '/', disallow: PRIVATE },
    ],
    sitemap: absoluteUrl('/sitemap.xml'),
    host: absoluteUrl('/'),
  };
}

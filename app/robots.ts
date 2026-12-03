import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/site';

/**
 * robots.txt — explicitly WELCOME search engines and the major AI assistants
 * (ChatGPT, Gemini, Perplexity, Claude, Google, Bing), so the parish can be
 * found and cited by them. The admin panel, API routes and the transient
 * post-payment page stay out of every index.
 *
 * NOTE: the production domain sits behind Cloudflare. If Cloudflare's
 * "Block AI bots" (Security → Bots) or its managed robots.txt (AI Crawl
 * Control → Manage robots.txt) are on, THEY override this file and keep
 * GPTBot/ClaudeBot/PerplexityBot out. Turn both off for this to take effect.
 */

// Assistants and crawlers we explicitly allow (index + cite + ground answers).
const AI_AND_SEARCH_BOTS = [
  // OpenAI / ChatGPT
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  // Google (Search + Gemini grounding)
  'Googlebot',
  'Google-Extended',
  // Microsoft Bing + Copilot
  'Bingbot',
  'BingPreview',
  // Perplexity
  'PerplexityBot',
  'Perplexity-User',
  // Anthropic / Claude
  'ClaudeBot',
  'Claude-User',
  'Claude-SearchBot',
  'anthropic-ai',
  'Claude-Web',
  // Apple, Meta, others that ground AI answers
  'Applebot',
  'Applebot-Extended',
  'Amazonbot',
  'meta-externalagent',
  'cohere-ai',
  'DuckDuckBot',
  'YandexBot',
];

const COMMON_DISALLOW = ['/admin', '/api', '/doneaza/multumim', '/firme/contract/'];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Everyone (default): index everything public.
      { userAgent: '*', allow: '/', disallow: COMMON_DISALLOW },
      // Named AI assistants + search engines: same access, stated explicitly
      // so their crawlers see an unambiguous "yes".
      ...AI_AND_SEARCH_BOTS.map((userAgent) => ({
        userAgent,
        allow: '/',
        disallow: COMMON_DISALLOW,
      })),
    ],
    sitemap: absoluteUrl('/sitemap.xml'),
    host: absoluteUrl('/'),
  };
}

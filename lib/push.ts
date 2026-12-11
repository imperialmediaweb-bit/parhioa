import webpush from 'web-push';
import { prisma } from './prisma';
import { errorField, errorMessage } from './errors';

const PUBLIC = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const PRIVATE = process.env.VAPID_PRIVATE_KEY;
const SUBJECT = process.env.VAPID_SUBJECT || 'mailto:contact@parohiasfteodoradelasihla.ro';

let configured = false;
function ensure(): boolean {
  if (configured) return true;
  if (!PUBLIC || !PRIVATE) return false;
  webpush.setVapidDetails(SUBJECT, PUBLIC, PRIVATE);
  configured = true;
  return true;
}

/** Push service host only (fcm.googleapis.com = Chrome/Android); the full endpoint is a credential. */
function pushService(endpoint: string): string {
  try {
    return new URL(endpoint).host;
  } catch {
    return 'endpoint invalid';
  }
}

export function isPushConfigured(): boolean {
  return !!(PUBLIC && PRIVATE);
}

export interface PushPayload {
  title: string;
  body: string;
  url?: string;
}

/**
 * Send a notification to every subscriber. Dead subscriptions (410/404) are
 * pruned automatically. Returns how many were delivered / removed.
 */
export async function sendPushToAll(payload: PushPayload): Promise<{ sent: number; removed: number; total: number }> {
  if (!ensure()) return { sent: 0, removed: 0, total: 0 };

  const subs = await prisma.pushSubscription.findMany();
  const data = JSON.stringify({
    title: payload.title.slice(0, 120),
    body: payload.body.slice(0, 300),
    url: payload.url || '/',
  });

  let sent = 0;
  const dead: number[] = [];
  const failed: string[] = [];

  await Promise.all(
    subs.map(async (s) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, data);
        sent++;
      } catch (err) {
        const code = errorField(err, 'statusCode');
        if (code === 404 || code === 410) dead.push(s.id);
        else
          failed.push(
            `#${s.id} ${pushService(s.endpoint)} ${code ?? '-'} ${String(errorField(err, 'body') ?? errorMessage(err)).slice(0, 160)}`,
          );
      }
    }),
  );

  if (failed.length) console.warn(`[push] ${failed.length} notificări nelivrate:\n${failed.join('\n')}`);
  if (dead.length) console.info(`[push] ${dead.length} abonamente expirate, șterse: #${dead.join(', #')}`);

  if (dead.length) {
    await prisma.pushSubscription.deleteMany({ where: { id: { in: dead } } }).catch(() => {});
  }

  return { sent, removed: dead.length, total: subs.length };
}

/**
 * Notify subscribers about freshly imported posts. Sends AT MOST one push per
 * import run: a single article when one is new, or a summary when several are.
 * Never throws — notification failure must not break the import.
 */
export async function notifyNewPosts(posts: { title: string; slug: string }[]): Promise<void> {
  try {
    if (!isPushConfigured() || posts.length === 0) return;
    if (posts.length === 1) {
      await sendPushToAll({
        title: 'Articol nou pe site',
        body: posts[0].title,
        url: `/blog/${posts[0].slug}`,
      });
    } else {
      await sendPushToAll({
        title: `${posts.length} articole noi pe site`,
        body: posts
          .slice(0, 3)
          .map((p) => p.title)
          .join(' · '),
        url: '/blog',
      });
    }
  } catch (err) {
    console.error('[push] notifyNewPosts failed:', err);
  }
}

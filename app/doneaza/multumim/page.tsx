import Link from 'next/link';
import { CheckCircle2, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { stripe } from '@/lib/stripe';
import { PixelDonatie } from '@/components/meta-pixel';
import { prisma } from '@/lib/prisma';
import { ChurchRising3D } from '@/components/site/church-rising-3d';
import { ronToBricks } from '@/lib/symbolic';

const CONSTRUCTION_SLUG = 'strangere-de-fonduri-pentru-construirea-bisericii';

/** Progresul real al zidirii (același calcul ca pe pagina campaniei). */
async function constructionProgress() {
  try {
    const [agg, donors] = await Promise.all([
      prisma.donation.aggregate({
        where: { campaign: CONSTRUCTION_SLUG, status: { in: ['completed', 'self_reported_bank'] } },
        _sum: { amount: true },
      }),
      prisma.donor.count({ where: { donations: { some: { campaign: CONSTRUCTION_SLUG } } } }),
    ]);
    return { percent: Math.min(100, ((agg._sum.amount || 0) / 1_500_000) * 100), donors };
  } catch {
    return null;
  }
}

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Mulțumim' };

export default async function MultumimPage(
  props: {
    searchParams: Promise<{ session_id?: string }>;
  }
) {
  const searchParams = await props.searchParams;
  let amount: number | null = null;
  let recurring = false;
  let campaign = '';
  let pomenire: string[] = [];

  if (searchParams.session_id && stripe) {
    try {
      const session = await stripe.checkout.sessions.retrieve(searchParams.session_id);
      amount = session.amount_total ? session.amount_total / 100 : null;
      recurring = session.metadata?.recurring === 'true';
      campaign = session.metadata?.campaign || '';
      pomenire = [session.metadata?.pomenireVii, session.metadata?.pomenireAdormiti]
        .map((x) => (x || '').trim())
        .filter(Boolean);
    } catch {}
  }

  // Pentru zidire: donatorul își vede cărămizile puse pe zidul bisericii.
  const isConstruction = campaign === CONSTRUCTION_SLUG;
  const progress = isConstruction && amount ? await constructionProgress() : null;
  const myBricks = amount ? ronToBricks(amount) : 0;

  return (
    <div className="container py-20 max-w-2xl text-center">
      {searchParams.session_id && <PixelDonatie valoare={amount} id={searchParams.session_id} />}
      <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-burgundy text-white mb-6">
        <CheckCircle2 className="h-12 w-12" />
      </div>
      <h1 className="font-display text-4xl sm:text-5xl font-semibold text-burgundy mb-4">
        Mulțumim!
      </h1>
      {amount && (
        <p className="font-display text-2xl text-ink mb-4">
          Donația ta de <strong>{amount} RON</strong>
          {recurring && ' lunar'} a fost primită.
        </p>
      )}
      {pomenire.length > 0 && (
        <p className="mx-auto mb-4 max-w-xl rounded-2xl border border-gold/40 bg-cream-card/60 px-5 py-3 font-serif text-ink">
          ☩ Vor fi pomeniți la Sfânta Liturghie: <strong className="text-burgundy">{pomenire.join(' · ')}</strong>
        </p>
      )}
      <p className="text-ink-muted text-lg leading-relaxed mb-8">
        Numele tău va fi pomenit la Sfânta Liturghie. Domnul Iisus Hristos să-ți răsplătească
        însutit jertfa și dragostea cu care ai răspuns acestei chemări.
      </p>

      {progress && myBricks > 0 && (
        <div className="mb-10 text-left">
          <ChurchRising3D percent={progress.percent} donors={Math.max(1, progress.donors)} myBricks={myBricks} />
        </div>
      )}

      <div className="bg-cream-card rounded-2xl p-6 mb-8">
        <Heart className="h-6 w-6 text-burgundy mx-auto mb-3" />
        <p className="font-serif italic text-ink-muted">
          „Dăruind pentru Biserică, te faci moștenitor al comorilor veșnice."
        </p>
        <p className="font-ceremonial text-xs uppercase tracking-[0.18em] text-burgundy mt-3">
          Sfântul Ioan Damaschin
        </p>
      </div>

      <div className="flex flex-wrap gap-3 justify-center">
        <Link href="/">
          <Button variant="default" size="lg">
            Înapoi acasă
          </Button>
        </Link>
        <Link href="/blog">
          <Button variant="outline" size="lg">
            Vezi noutățile parohiei
          </Button>
        </Link>
      </div>
    </div>
  );
}

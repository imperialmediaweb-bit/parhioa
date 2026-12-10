import { JsonLd } from './jsonld';
import { Brau } from '@/components/site/brau';
import { faqPageJsonLd } from '@/lib/jsonld';
import { SectionEyebrow } from './section-eyebrow';
import { protectEmails } from '@/lib/protect-emails';

/**
 * Visible FAQ section + matching FAQPage JSON-LD. The questions use real
 * phrasing people search for (where is the parish, how do I donate, how much
 * is a brick, when is the feast, 3,5%), so AI assistants can cite direct
 * answers and Google can show FAQ rich results. The schema is only emitted for
 * the Q&A actually rendered here (Google's rule).
 */
export function Faq({
  items,
  title = 'Întrebări frecvente',
  eyebrow = 'Bine de știut',
}: {
  items: Array<{ q: string; a: string }>;
  title?: string;
  eyebrow?: string;
}) {
  if (!items.length) return null;
  return (
    <section className="container py-12 sm:py-16">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <SectionEyebrow align="center">{eyebrow}</SectionEyebrow>
          <h2 className="font-display text-3xl sm:text-4xl text-burgundy">{title}</h2>
          <Brau className="mt-5" />
        </div>
        <div className="divide-y divide-gold/25 rounded-3xl border border-gold/30 bg-cream-card/40 px-5 sm:px-7">
          {items.map((it) => (
            <details key={it.q} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-[17px] sm:text-lg text-navy">
                <span>{it.q}</span>
                <span className="text-gold-dark transition-transform group-open:rotate-45 text-2xl leading-none">
                  +
                </span>
              </summary>
              <p className="mt-3 text-ink-muted leading-relaxed text-[15px] sm:text-base">{protectEmails(it.a)}</p>
            </details>
          ))}
        </div>
      </div>
      <JsonLd data={faqPageJsonLd(items)} />
    </section>
  );
}

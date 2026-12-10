import Link from 'next/link';
import { Building2, FileText, Landmark, ClipboardCheck, Phone, Mail } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { FadeIn } from '@/components/magicui/fade-in';
import { CopyButton } from '@/components/site/copy-button';
import { SectionEyebrow } from '@/components/site/section-eyebrow';
import { EmailLink } from '@/components/site/email-link';
import { protectEmails } from '@/lib/protect-emails';
import { PAROHIE_EMAIL } from '@/lib/firme';

/**
 * „Pentru firme: deveniți ctitori” — sponsorizare din impozitul pe profit.
 * Textul urmează anunțul părintelui paroh (Facebook, decembrie 2026).
 */
const IBAN = 'RO13CECEB00030RON2913441';

const STEPS = [
  {
    icon: FileText,
    title: 'Încheiați contractul de sponsorizare',
    body: 'Contractul este pus la dispoziție de parohie și se semnează de reprezentantul legal al firmei.',
  },
  {
    icon: Landmark,
    title: 'Virați suma în contul parohiei',
    body: 'CEC Bank, pe numele Parohia „Sfânta Cuvioasă Teodora de la Sihla” – Botoșani.',
  },
  {
    icon: ClipboardCheck,
    title: 'Formalitățile fiscale, prin contabil',
    body: 'Contabilul firmei depune la ANAF formularele corespunzătoare, potrivit legislației în vigoare.',
  },
];

export function SponsorizareFirme() {
  return (
    <section id="firme" className="container pb-12 sm:pb-16 scroll-mt-24">
      <div className="max-w-4xl mx-auto">
        <FadeIn>
          <div className="text-center mb-8">
            <SectionEyebrow align="center">Pentru firme</SectionEyebrow>
            <h2 className="font-display text-3xl sm:text-4xl text-burgundy">
              Deveniți ctitor <em className="italic">din impozitul pe profit</em>
            </h2>
            <p className="text-ink-muted mt-3 max-w-2xl mx-auto leading-relaxed">
              Societățile comerciale plătitoare de impozit pe profit pot direcționa până la{' '}
              <strong className="text-ink">20% din impozitul pe profit</strong> pentru sprijinirea lucrărilor
              bisericești, în limitele și condițiile prevăzute de lege. În limitele facilităților fiscale, sprijinul nu
              este o cheltuială în plus pentru firmă, ci o parte din impozitul datorat statului, transformată în dar
              pentru biserică.
            </p>
          </div>
        </FadeIn>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {STEPS.map((s, i) => (
            <FadeIn key={s.title} delay={0.05 * i}>
              <Card className="h-full p-5 bg-white border border-gold/30">
                <div className="flex items-center gap-3 mb-2">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-burgundy text-cream font-display">
                    {i + 1}
                  </span>
                  <s.icon className="h-5 w-5 text-burgundy" />
                </div>
                <h3 className="font-display text-lg text-navy leading-snug">{s.title}</h3>
                <p className="text-sm text-ink-muted mt-1 leading-relaxed">{s.body}</p>
              </Card>
            </FadeIn>
          ))}
        </div>

        <FadeIn delay={0.15}>
          <Card className="mt-5 p-5 sm:p-6 bg-gradient-to-br from-cream-card via-cream-deep/40 to-cream-card border border-gold/30">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:justify-between">
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-[0.16em] text-ink-soft">IBAN · CEC Bank</p>
                <p className="font-mono text-base sm:text-lg text-navy break-all">{IBAN}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <CopyButton value={IBAN} label="Copiază IBAN" />
                <Link
                  href="/firme#contract"
                  className="inline-flex items-center gap-2 rounded-full bg-burgundy px-5 py-2.5 text-sm font-semibold text-cream hover:bg-burgundy-dark transition-colors"
                >
                  <Building2 className="h-4 w-4" /> Contractul completat automat (CUI)
                </Link>
                <a
                  href="/firme/contract.pdf"
                  className="inline-flex items-center gap-2 rounded-full border border-gold/50 px-5 py-2.5 text-sm font-semibold text-navy hover:bg-white transition-colors"
                >
                  Contract gol PDF (de mână)
                </a>
                <a
                  href="/firme/contract.docx"
                  className="inline-flex items-center gap-2 rounded-full border border-gold/50 px-5 py-2.5 text-sm font-semibold text-navy hover:bg-white transition-colors"
                >
                  Word (la calculator)
                </a>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gold/25 flex flex-col sm:flex-row gap-2 sm:gap-6 text-sm text-ink">
              <span className="text-ink-muted">Lămuriri: Pr. Paroh Ailenei Cătălin</span>
              <a href="tel:+40754857903" className="inline-flex items-center gap-1.5 hover:text-burgundy">
                <Phone className="h-4 w-4 text-burgundy" /> 0754 857 903
              </a>
              <EmailLink
                address={PAROHIE_EMAIL}
                className="inline-flex items-center gap-1.5 hover:text-burgundy break-all"
              >
                <Mail className="h-4 w-4 text-burgundy" /> {protectEmails(PAROHIE_EMAIL)}
              </EmailLink>
            </div>
          </Card>
        </FadeIn>
      </div>
    </section>
  );
}

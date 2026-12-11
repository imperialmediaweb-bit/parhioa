import { Hero } from '@/components/site/hero';
import { SectionEyebrow } from '@/components/site/section-eyebrow';
import { AJUNUL, AJUNUL_AN } from '@/lib/ajunul';
import { LOC_SLUJBE } from '@/lib/program-slujbe';
import { PAROH_TELEFON } from '@/lib/firme';
import { pageMetadata } from '@/lib/site';
import { CautaStrada } from './cauta-strada';

export const metadata = pageMetadata({
  title: `Ajunul Nașterii Domnului ${AJUNUL_AN}`,
  path: '/ajunul',
  description: `Programul cu Ajunul ${AJUNUL_AN} al Parohiei Sf. Teodora de la Sihla din Botoșani: pe ce străzi și la ce oră vine părintele, zi de zi. Căutați-vă strada.`,
});

export default function AjunulPage() {
  return (
    <>
      <Hero
        title={`Ajunul Nașterii Domnului ${AJUNUL_AN}`}
        subtitle="Pe ce străzi și la ce oră vine părintele cu icoana Nașterii Domnului."
        breadcrumb={[{ label: 'Acasă', href: '/' }, { label: 'Ajunul' }]}
      />

      <section className="container py-10 sm:py-14 max-w-3xl">
        <SectionEyebrow>Hristos Se naște, slăviți-L!</SectionEyebrow>
        <p className="text-ink-muted leading-relaxed text-[17px] mb-8">
          Căutați strada și blocul în care locuiți ca să vedeți ziua și ora la care vine părintele. Dacă strada
          dumneavoastră nu apare sau nu puteți fi acasă, sunați-l pe părinte la{' '}
          <a href={`tel:${PAROH_TELEFON.replace(/\s/g, '')}`} className="text-burgundy underline underline-offset-2">
            {PAROH_TELEFON}
          </a>
          .
        </p>
        <CautaStrada zile={AJUNUL} />
        <p className="mt-10 text-sm text-ink-soft">
          Programul poate suferi mici întârzieri. Slujbele continuă după programul obișnuit la {LOC_SLUJBE.nume},{' '}
          {LOC_SLUJBE.adresa}.
        </p>
      </section>
    </>
  );
}

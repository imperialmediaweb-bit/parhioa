import Link from 'next/link';
import { Brau } from '@/components/site/brau';
import { Hero } from '@/components/site/hero';
import { SectionEyebrow } from '@/components/site/section-eyebrow';
import { FadeIn } from '@/components/magicui/fade-in';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ShimmerButton } from '@/components/magicui/shimmer-button';
import {
  CheckCircle2,
  Mail,
  Pin,
  Calendar,
  Building2,
  Download,
  FileText,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { getImages } from '@/lib/images';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'Redirecționează 3,5%',
  path: '/redirectioneaza-3-5',
  description:
    'Redirecționează 3,5% din impozit către Parohia „Sfânta Cuvioasă Teodora" din Botoșani. Completezi formularul 230 și sprijini zidirea bisericii.',
});

// Official ANAF form 230, hosted on the Romanian National Tax Authority's
// portal. Stable URL. The parish CIF the donor needs (48801453) is
// pre-printed in the "Susține parohia" sub-section just below.
const ANAF_230_PDF_URL =
  'https://static.anaf.ro/static/10/Anaf/formulare/Anexa_1_OPANAF_15_2021_an2023.pdf';
const WHATSAPP_PHONE = '40754510167';
const WHATSAPP_DISPLAY = '+40 754 510 167';
const CONTACT_EMAIL = 'contact@parohiasfteodoradelasihla.ro';

export default async function Redirect35Page() {
  const IMG = await getImages();
  return (
    <>
      <Hero
        title="Redirecționează 3,5%"
        subtitle="Susține zidirea bisericii noastre."
        breadcrumb={[{ label: 'Acasă', href: '/' }, { label: 'Redirecționează 3,5%' }]}
      />

      {/* Intro card with photo */}
      <section className="container py-12">
        <FadeIn>
          <Card className="bg-cream-card border-0 p-2 rounded-3xl overflow-hidden">
            <div className="grid lg:grid-cols-2">
              <div className="p-8 lg:p-12 self-center">
                <SectionEyebrow>Ajută-ne cu 3,5% din impozitul pe venit</SectionEyebrow>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-tight mb-4">
                  Fără nici un cost pentru tine, <em className="italic text-burgundy">dar cu impact</em>
                </h2>
                <p className="text-ink-muted leading-relaxed text-[17px] mb-6">
                  Fără niciun cost pentru tine, poți contribui la construirea unui loc de rugăciune
                  pentru comunitatea noastră. Completează formularul și ajută-ne să punem cărămidă
                  peste cărămidă în Casa Domnului.
                </p>
                <a href="#completeaza" >
                  <Button size="lg">Completează formularul</Button>
                </a>
              </div>
              <div className="aspect-[4/3] lg:aspect-auto lg:min-h-[400px] overflow-hidden rounded-2xl">
                <img
                  src={IMG.redirectChurch}
                  alt="Biserica viitoare"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </Card>
        </FadeIn>
      </section>

      {/* How money is used */}
      <section className="container py-12">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-12 items-center">
          <FadeIn>
            <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-lg">
              <img
                src={IMG.donationFamily}
                alt="Cărămizi pentru zidirea bisericii"
                className="w-full h-full object-cover"
              />
            </div>
          </FadeIn>
          <FadeIn delay={0.15}>
            <SectionEyebrow>Părintele Cătălin Ailenei</SectionEyebrow>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-tight mb-5">
              Cum vor fi folosiți <em className="italic text-burgundy">banii?</em>
            </h2>
            <p className="text-ink-muted leading-relaxed text-[17px] mb-5">
              Fiecare donație, fiecare formular 230 completat și fiecare ajutor primit va merge către:
            </p>
            <ul className="space-y-3">
              {[
                'Pregătirea terenului',
                'Fundația bisericii',
                'Zidirea pereților și montarea acoperișului',
                'Amenajarea Sfântului Altar și a spațiului pentru credincioși',
                'Achiziția icoanelor, mobilierului liturgic și obiectelor necesare pentru slujbe',
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-ink">
                  <CheckCircle2 className="h-5 w-5 text-burgundy flex-shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </FadeIn>
        </div>
      </section>

      {/* Why */}
      <section className="bg-cream py-12">
        <div className="container max-w-3xl text-center">
          <FadeIn>
            <SectionEyebrow align="center">Implică-te</SectionEyebrow>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight mb-6">
              Cum și de ce să faci asta?
            </h2>
            <Brau className="mt-5" />
            <div className="space-y-4 text-ink-muted text-[17px] leading-relaxed text-left">
              <p>
                Redirecționează 3,5% din impozitul pe venit către Parohia Sfânta Cuvioasă Teodora de
                la Sihla și devino parte din zidirea primei noastre biserici!
              </p>
              <p>
                Gestul tău nu te costă nimic! Este vorba de o sumă care oricum ar ajunge la bugetul
                de stat. Acum, cu o simplă completare a Formularului 230, poți decide ca acești bani
                să ajute direct comunitatea ta.
              </p>
              <p className="font-display text-xl italic text-burgundy text-center mt-6">
                De ce să faci asta?
              </p>
              <p>
                Pentru că fiecare formular înseamnă o cărămidă în plus la temelia unei biserici unde
                generații întregi se vor ruga, se vor boteza, se vor cununa și vor primi binecuvântarea
                lui Dumnezeu.
              </p>
              <p>
                În plus, o parte din fonduri va merge către sprijinirea familiilor aflate în
                dificultăți: copii, bătrâni, bolnavi, oameni care au nevoie de ajutorul nostru.
              </p>
              <p className="text-center font-display text-xl italic text-burgundy mt-6">
                Este un act simplu, dar cu impact uriaș!
              </p>
              <p className="text-center">
                Cu doar câteva minute din timpul tău, poți transforma 3,5% din impozitul pe venit
                într-o lucrare de credință și iubire.
              </p>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Steps (4 steps, exactly as on the live site) + download form */}
      <section className="container py-12">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-12 items-start">
          <FadeIn>
            <SectionEyebrow>Pașii</SectionEyebrow>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-tight mb-6">
              Care sunt <em className="italic text-burgundy">pașii?</em>
            </h2>
            <ol className="space-y-5">
              <li className="flex gap-4">
                <span className="flex-shrink-0 h-9 w-9 rounded-full bg-burgundy text-white flex items-center justify-center font-display text-lg font-semibold">
                  1
                </span>
                <p className="text-ink-muted leading-relaxed pt-1">
                  <strong className="text-ink">Completează formularul</strong> de mai jos direct
                  online. Poți completa și semna digital, fără programe speciale.
                </p>
              </li>
              <li className="flex gap-4">
                <span className="flex-shrink-0 h-9 w-9 rounded-full bg-burgundy text-white flex items-center justify-center font-display text-lg font-semibold">
                  2
                </span>
                <p className="text-ink-muted leading-relaxed pt-1">
                  <strong className="text-ink">După completare</strong>, descarcă PDF-ul generat
                  cu semnătura ta.
                </p>
              </li>
              <li className="flex gap-4">
                <span className="flex-shrink-0 h-9 w-9 rounded-full bg-burgundy text-white flex items-center justify-center font-display text-lg font-semibold">
                  3
                </span>
                <p className="text-ink-muted leading-relaxed pt-1">
                  <strong className="text-ink">Trimite PDF-ul completat</strong> pe e-mail la{' '}
                  <a href={`mailto:${CONTACT_EMAIL}`} className="text-burgundy hover:underline">
                    {CONTACT_EMAIL}
                  </a>{' '}
                  sau pe{' '}
                  <a
                    href={`https://wa.me/${WHATSAPP_PHONE}`}
                    className="text-burgundy hover:underline"
                  >
                    WhatsApp la {WHATSAPP_DISPLAY}
                  </a>
                  .
                </p>
              </li>
              <li className="flex gap-4">
                <span className="flex-shrink-0 h-9 w-9 rounded-full bg-cream-deep text-burgundy border-2 border-burgundy flex items-center justify-center font-display text-lg font-semibold">
                  4
                </span>
                <p className="text-ink-muted leading-relaxed pt-1">
                  <strong className="text-ink">(opțional)</strong> Dacă preferi, poți descărca
                  formularul, îl completezi de mână, îl semnezi și ne poți trimite o poză clară cu
                  el tot pe WhatsApp.
                </p>
              </li>
            </ol>
          </FadeIn>

          {/* Right column: Form preview + BIG download button */}
          <FadeIn delay={0.15}>
            <Card className="bg-cream-card border-0 p-6 sm:p-8 rounded-3xl">
              <div className="bg-white rounded-2xl p-6 sm:p-8 text-center">
                <p className="font-ceremonial uppercase text-xs tracking-[0.18em] text-burgundy mb-4">
                  Formularul ANAF 230
                </p>
                <h3 className="font-display text-2xl font-semibold mb-5">
                  Descarcă formularul
                </h3>
                <div className="relative mx-auto max-w-[300px] mb-6">
                  <img
                    src={IMG.redirectForm}
                    alt="Formular 230 ANAF — preview"
                    className="w-full rounded-lg shadow-md"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-burgundy/10 to-transparent rounded-lg pointer-events-none" />
                </div>
                <p className="text-sm text-ink-muted mb-6">
                  Descarcă PDF-ul oficial al Formularului 230 — completează manual sau
                  electronic și trimite-l către parohie.
                </p>
                <a
                  href={ANAF_230_PDF_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-burgundy hover:bg-burgundy-dark text-white font-semibold px-7 py-4 rounded-full transition shadow-lg hover:shadow-xl text-base"
                >
                  <Download className="h-5 w-5" />
                  Descarcă formular 230 (PDF)
                </a>
                <p className="text-xs text-ink-soft mt-4 leading-relaxed">
                  Se deschide PDF-ul oficial al ANAF. Îl completați acasă cu pixul
                  sau electronic, apoi îl trimiteți la ANAF sau direct nouă la{' '}
                  <a href={`mailto:${CONTACT_EMAIL}`} className="text-burgundy underline">
                    {CONTACT_EMAIL}
                  </a>{' '}
                  — îl depunem noi pentru dumneavoastră.
                </p>
              </div>
            </Card>
          </FadeIn>
        </div>
      </section>

      {/* Online form helper — opens the ANAF Spațiul Privat Virtual flow */}
      <section id="completeaza" className="bg-cream-card py-12 scroll-mt-24">
        <div className="container max-w-3xl text-center">
          <FadeIn>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight mb-4">
              Sau completați direct online
            </h2>
            <p className="text-ink-muted text-[17px] leading-relaxed mb-6 max-w-2xl mx-auto">
              Dacă aveți cont pe <strong>Spațiul Privat Virtual</strong> al ANAF,
              puteți depune formularul 230 electronic, semnat cu semnătură
              electronică. Nu trebuie să imprimați nimic.
            </p>
            <a
              href="https://www.anaf.ro/anaf/internet/ANAF/servicii_online/inreg_inrol_pf_pj_spv"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-burgundy text-cream font-semibold hover:bg-burgundy-dark transition-colors"
            >
              <FileText className="h-4 w-4" /> Deschide ANAF Spațiul Privat Virtual
            </a>
            <p className="text-xs text-ink-soft mt-4 italic">
              Asigurați-vă că ați completat în formular CIF-ul parohiei:{' '}
              <strong className="text-burgundy">48801453</strong>.
            </p>
          </FadeIn>
        </div>
      </section>

      {/* Quick contact buttons */}
      <section className="container py-10">
        <div className="grid sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="flex items-center justify-center gap-3 p-4 rounded-2xl bg-cream-card hover:bg-cream-deep transition border border-border"
          >
            <Mail className="h-5 w-5 text-burgundy" />
            <span className="text-sm font-medium">Trimite pe email</span>
          </a>
          <a
            href={`https://wa.me/${WHATSAPP_PHONE}`}
            target="_blank"
            rel="noopener"
            className="flex items-center justify-center gap-3 p-4 rounded-2xl bg-cream-card hover:bg-cream-deep transition border border-border"
          >
            <MessageCircle className="h-5 w-5 text-burgundy" />
            <span className="text-sm font-medium">WhatsApp</span>
          </a>
          <a
            href={`tel:+${WHATSAPP_PHONE}`}
            className="flex items-center justify-center gap-3 p-4 rounded-2xl bg-cream-card hover:bg-cream-deep transition border border-border"
          >
            <Phone className="h-5 w-5 text-burgundy" />
            <span className="text-sm font-medium">{WHATSAPP_DISPLAY}</span>
          </a>
        </div>
      </section>

      {/* Parish info */}
      <section className="container py-12">
        <FadeIn>
          <Card className="bg-lavender-soft border-0 p-8 sm:p-12 rounded-3xl">
            <SectionEyebrow align="center">Implică-te</SectionEyebrow>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-center mb-3">
              Datele Parohiei Sfânta Cuvioasă Teodora de la Sihla
            </h2>
            <Brau className="mt-5" />
            <p className="text-center text-ink-muted max-w-2xl mx-auto mb-10">
              Parohia noastră este înregistrată oficial și are toate documentele necesare pentru a
              putea primi redirecționarea celor 3,5% din impozitul pe venit. Iată informațiile complete:
            </p>

            <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
              <div>
                <h3 className="font-display text-xl font-semibold text-burgundy mb-4 flex items-center gap-2">
                  <Building2 className="h-5 w-5" /> Date de identificare fiscală
                </h3>
                <ul className="space-y-2 text-ink-muted text-sm">
                  <li>
                    <strong className="text-ink">Denumire:</strong> Parohia „Sfânta Cuvioasă Teodora
                    de la Sihla&quot; – Botoșani
                  </li>
                  <li>
                    <strong className="text-ink">Adresă:</strong> Județul Botoșani, Municipiul
                    Botoșani, Strada Pacea, Nr. 45B
                  </li>
                  <li>
                    <strong className="text-ink">CIF/CUI:</strong> 48801453
                  </li>
                  <li>
                    <strong className="text-ink">Data atribuirii codului fiscal:</strong> 19.09.2023
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="font-display text-xl font-semibold text-burgundy mb-4 flex items-center gap-2">
                  <Calendar className="h-5 w-5" /> Date oficiale de înființare
                </h3>
                <ul className="space-y-2 text-ink-muted text-sm">
                  <li>
                    <strong className="text-ink">Decizie de înființare:</strong> Decizia nr. 60/2022
                    emisă de Mitropolia Moldovei și Bucovinei
                  </li>
                  <li>
                    <strong className="text-ink">Data înființării:</strong> 23 noiembrie 2022
                  </li>
                  <li>
                    <strong className="text-ink">Aparține de:</strong> Protopopiatul Botoșani,
                    Arhiepiscopia Iașilor
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-10 pt-8 border-t border-lavender/40 text-center max-w-md mx-auto space-y-3">
              <h3 className="font-display text-xl font-semibold text-burgundy mb-2 flex items-center justify-center gap-2">
                <Pin className="h-5 w-5" /> Email de contact pentru formular 230
              </h3>
              <p className="flex items-center justify-center gap-2 text-ink">
                <Mail className="h-4 w-4 text-burgundy" />
                <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-burgundy">
                  {CONTACT_EMAIL}
                </a>
              </p>
              <p className="text-ink">
                <strong>WhatsApp:</strong>{' '}
                <a
                  href={`https://wa.me/${WHATSAPP_PHONE}`}
                  className="hover:text-burgundy"
                >
                  {WHATSAPP_DISPLAY}
                </a>
              </p>
            </div>
          </Card>
        </FadeIn>
      </section>
    </>
  );
}

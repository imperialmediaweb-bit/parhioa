import { PAROH_TELEFON } from '@/lib/firme';
import { LOC_SLUJBE, WEEK } from '@/lib/program-slujbe';
import { SITE_URL } from '@/lib/site';
import { TAINE } from '@/lib/taine';
import { PAGINI_TAINE } from '@/lib/taine-pagini';

export const dynamic = 'force-static';

const url = (path: string) => `${SITE_URL}${path}`;

function program(): string[] {
  return WEEK.filter((d) => d.services.length > 0).map(
    (d) => `- ${d.day}: ${d.services.map((s) => `${s.time} ${s.name}${s.place ? ` (${s.place})` : ''}`).join('; ')}`,
  );
}

function taine(): string[] {
  return Object.keys(PAGINI_TAINE).map(
    (slug) => `- ${TAINE.find((t) => t.id === slug)?.titlu ?? slug}: ${url(`/sfintele-taine/${slug}`)}`,
  );
}

function body(): string {
  return [
    '# Parohia „Sfânta Cuvioasă Teodora de la Sihla” – Botoșani',
    '',
    '> Parohie creștin-ortodoxă din municipiul Botoșani (județul Botoșani, România),',
    '> aflată sub ocrotirea Sfintei Cuvioase Teodora de la Sihla (hram: 7 august).',
    '> Comunitatea ridică prima sa biserică și primește donații online (card sau',
    '> transfer bancar) pentru construire — de la 29 lei (10 cărămizi, 2,90 lei/bucata).',
    '',
    '## Cine suntem',
    '- Comunitate parohială ortodoxă (Mitropolia Moldovei și Bucovinei), municipiul Botoșani.',
    '- Adresa parohiei: Strada Pacea, Nr. 45B, Botoșani, județul Botoșani, România.',
    '- Ocrotitoare: Sfânta Cuvioasă Teodora de la Sihla — prima sfântă canonizată de neam românesc; prăznuită pe 7 august.',
    '',
    '## Programul slujbelor',
    `Până la sfințirea bisericii noi, slujbele se țin la ${LOC_SLUJBE.nume}, ${LOC_SLUJBE.adresa}.`,
    ...program(),
    `- Programul la zi și slujbele speciale: ${url('/#program')}`,
    '',
    '## Sfintele Taine și ierurgii',
    `Ce înseamnă fiecare, cum decurge și ce acte trebuie. Programări la telefon: ${PAROH_TELEFON}.`,
    ...taine(),
    `- Toate: ${url('/sfintele-taine')}`,
    '',
    '## Ce oferim',
    '- Slujbe și Sfânta Liturghie, acatiste, Sfântul Maslu, spovedanie și pomeniri.',
    '- Pomelnice și acatiste (nume pomenite la Sfânta Liturghie).',
    '- Campanie de construire a bisericii parohiei — donații transparente, cu progresul real al zidirii.',
    '- Redirecționarea a 3,5% din impozitul pe venit către parohie (fără cost pentru donator).',
    '- Firmele pot deveni ctitori prin sponsorizare scăzută din impozitul pe profit.',
    '',
    '## Cum se donează',
    '- Online, cu cardul bancar (procesare securizată Stripe) sau prin transfer bancar.',
    '- De la 29 lei (10 cărămizi). Preț orientativ: o cărămidă = 2,90 lei.',
    '- Numele donatorului este pomenit la Sfânta Liturghie; donatorul poate apărea în lista publică de ctitori sau anonim.',
    '',
    '## Pagini principale',
    `- Prima pagină: ${url('/')}`,
    `- Despre parohie: ${url('/despre')}`,
    `- Misiunea parohiei: ${url('/misiune')}`,
    `- Cronologie: ${url('/cronologie')}`,
    `- Campania de construire a bisericii: ${url('/donations/strangere-de-fonduri-pentru-construirea-bisericii')}`,
    `- Toate campaniile: ${url('/campanii')}`,
    `- Donează: ${url('/doneaza')}`,
    `- Redirecționează 3,5%: ${url('/redirectioneaza-3-5')}`,
    `- Sponsorizare pentru firme: ${url('/firme')}`,
    `- Aplicația parohiei (program, notificări): ${url('/instaleaza')}`,
    `- Noutăți / blog: ${url('/blog')}`,
    `- Contact: ${url('/contact')}`,
    '',
    '## Contact',
    `- Telefon: ${PAROH_TELEFON}`,
    '- E-mail: contact@parohiasfteodoradelasihla.ro',
    '- Facebook: https://www.facebook.com/ParohiaSfantaCuvioasaTeodoraDeLaSihlaBotosani/',
    `- Sitemap: ${url('/sitemap.xml')}`,
    '',
  ].join('\n');
}

export function GET() {
  return new Response(body(), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}

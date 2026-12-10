import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { isAdminAuthorized } from '@/lib/admin-auth';
import { AdminGate } from '../admin-gate';
import { STATUS_LABEL } from '@/lib/firme';
import { StatusActions } from './status-actions';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin · Contracte firme', robots: { index: false } };

const BADGE: Record<string, string> = {
  generat: 'bg-amber-50 text-amber-800 ring-amber-200',
  semnat: 'bg-sky-50 text-sky-800 ring-sky-200',
  platit: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  anulat: 'bg-gray-100 text-gray-500 ring-gray-200',
};

export default async function AdminFirmePage(props: { searchParams: Promise<{ key?: string; status?: string }> }) {
  const searchParams = await props.searchParams;
  if (!(await isAdminAuthorized(searchParams.key))) return <AdminGate />;
  const keyParam = searchParams.key ? `?key=${encodeURIComponent(searchParams.key)}` : '';
  const kq = searchParams.key ? `?key=${encodeURIComponent(searchParams.key)}` : '';
  const filter = searchParams.status && STATUS_LABEL[searchParams.status] ? searchParams.status : undefined;

  const [rows, groups] = await Promise.all([
    prisma.sponsorshipContract.findMany({
      where: filter ? { status: filter } : undefined,
      orderBy: { createdAt: 'desc' },
      include: { signedFile: { select: { id: true, filename: true, size: true, createdAt: true } } },
      take: 500,
    }),
    prisma.sponsorshipContract.groupBy({ by: ['status'], _count: { _all: true }, _sum: { suma: true } }),
  ]);
  const g = (st: string) => groups.find((x) => x.status === st);
  const kpis = [
    {
      label: 'Contracte generate',
      v: groups.filter((x) => x.status !== 'anulat').reduce((s, x) => s + x._count._all, 0),
      sub: 'toate, fără anulate',
    },
    {
      label: 'Semnate, neplătite',
      v: g('semnat')?._count._all ?? 0,
      sub: `${(g('semnat')?._sum.suma ?? 0).toLocaleString('ro-RO')} lei de primit`,
    },
    {
      label: 'Plătite',
      v: g('platit')?._count._all ?? 0,
      sub: `${(g('platit')?._sum.suma ?? 0).toLocaleString('ro-RO')} lei`,
    },
    {
      label: 'Doar generate',
      v: g('generat')?._count._all ?? 0,
      sub: `${(g('generat')?._sum.suma ?? 0).toLocaleString('ro-RO')} lei promiși`,
    },
  ];

  return (
    <div className="container max-w-7xl py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href={`/admin${keyParam}`} className="text-xs text-gold-dark hover:text-burgundy">
            ← Admin
          </Link>
          <h1 className="font-display text-3xl text-burgundy">Contracte firme</h1>
          <p className="text-sm text-ink-soft">Sponsorizări din impozitul pe profit, completate pe pagina /firme.</p>
        </div>
        <Link
          href="/firme"
          target="_blank"
          className="rounded-full border border-gold/50 px-4 py-2 text-sm text-navy hover:bg-cream-card"
        >
          Vezi pagina pentru firme ↗
        </Link>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((k) => (
          <div
            key={k.label}
            className="rounded-2xl border border-gold/40 bg-gradient-to-br from-white to-cream-card p-4"
          >
            <p className="text-[11px] font-medium uppercase tracking-wider text-gold-dark">{k.label}</p>
            <p className="mt-1 font-display text-2xl text-burgundy">{k.v}</p>
            <p className="text-[11px] text-ink-soft">{k.sub}</p>
          </div>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap gap-2 text-sm">
        {[
          ['', 'Toate'],
          ['generat', 'Generate'],
          ['semnat', 'Semnate'],
          ['platit', 'Plătite'],
          ['anulat', 'Anulate'],
        ].map(([st, l]) => {
          const on = (filter || '') === st;
          const params = new URLSearchParams();
          if (searchParams.key) params.set('key', searchParams.key);
          if (st) params.set('status', st);
          const qs = params.toString();
          return (
            <Link
              key={l}
              href={`/admin/firme${qs ? `?${qs}` : ''}`}
              className={`rounded-full px-3.5 py-1.5 ring-1 ${on ? 'bg-burgundy text-cream ring-burgundy' : 'text-navy ring-gold/40 hover:bg-cream-card'}`}
            >
              {l}
            </Link>
          );
        })}
      </div>

      {rows.length === 0 ? (
        <p className="rounded-2xl border border-border bg-white p-6 text-sm text-ink-soft">Niciun contract încă.</p>
      ) : (
        <div className="space-y-3">
          {rows.map((c) => (
            <div key={c.id} className="rounded-2xl border border-border bg-white p-4 sm:p-5">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-ink-soft">{c.nr}</span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${BADGE[c.status] || ''}`}
                    >
                      {STATUS_LABEL[c.status] || c.status}
                      {c.status !== 'generat' && c.sursaSemnat ? ` · ${c.sursaSemnat}` : ''}
                    </span>
                    <span className="text-[11px] text-ink-soft">
                      {c.createdAt.toLocaleString('ro-RO', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                        timeZone: 'Europe/Bucharest',
                      })}
                    </span>
                  </div>
                  <p className="mt-1 font-display text-lg text-navy">{c.denumire}</p>
                  <p className="text-sm text-ink-muted">
                    CUI {c.cui}
                    {c.regCom ? ` · ${c.regCom}` : ''}
                    {c.localitate ? ` · ${c.localitate}` : ''}
                  </p>
                  <p className="text-sm text-ink-muted">
                    {c.reprezentant ? `${c.reprezentant}${c.functie ? ` (${c.functie})` : ''} · ` : ''}
                    <a href={`mailto:${c.email}`} className="text-burgundy underline-offset-2 hover:underline">
                      {c.email}
                    </a>
                    {c.telefon ? (
                      <>
                        {' · '}
                        <a href={`tel:${c.telefon}`} className="text-burgundy">
                          {c.telefon}
                        </a>
                      </>
                    ) : null}
                  </p>
                </div>
                <div className="shrink-0 text-left lg:text-right">
                  <p className="font-display text-2xl text-burgundy">{c.suma.toLocaleString('ro-RO')} lei</p>
                  <p className="text-[12px] text-ink-soft">
                    {Math.floor(c.suma / 2.9).toLocaleString('ro-RO')} cărămizi
                  </p>
                </div>
              </div>
              <div className="mt-3 flex flex-col gap-3 border-t border-border pt-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap gap-2 text-sm">
                  <a
                    href={`/api/admin/firme/${c.id}/pdf${kq}`}
                    target="_blank"
                    className="rounded-full bg-cream-card px-3 py-1 text-navy ring-1 ring-gold/40 hover:bg-cream-deep"
                  >
                    📄 Contract PDF
                  </a>
                  <a
                    href={`/api/admin/firme/${c.id}/docx${kq}`}
                    className="rounded-full bg-cream-card px-3 py-1 text-navy ring-1 ring-gold/40 hover:bg-cream-deep"
                  >
                    📝 Word
                  </a>
                  {c.signedFile ? (
                    <a
                      href={`/api/admin/firme/${c.id}/semnat${kq}`}
                      target="_blank"
                      className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100"
                    >
                      ✍️ Contract semnat ({Math.round(c.signedFile.size / 1024)} KB)
                    </a>
                  ) : (
                    <span className="rounded-full px-3 py-1 text-ink-soft ring-1 ring-border">
                      Semnat: încă neîncărcat pe site
                    </span>
                  )}
                  <a
                    href={`/firme/contract/${c.token}`}
                    target="_blank"
                    className="rounded-full px-3 py-1 text-ink-muted ring-1 ring-border hover:bg-cream-card"
                  >
                    Pagina firmei ↗
                  </a>
                </div>
                <StatusActions id={c.id} status={c.status} adminKey={searchParams.key} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

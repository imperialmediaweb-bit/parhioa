import { prisma } from '@/lib/prisma';
import { isAdminAuthorized } from '@/lib/admin-auth';
import { AdminGate } from '../admin-gate';
import { SlujbeForm, StergeSlujba } from './slujbe-form';
import { WEEK, dataPeste, reamintirePentruMaine } from '@/lib/program-slujbe';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin · Slujbe speciale', robots: { index: false } };

export default async function AdminSlujbePage(props: { searchParams: Promise<{ key?: string }> }) {
  const searchParams = await props.searchParams;
  if (!(await isAdminAuthorized(searchParams.key))) return <AdminGate />;
  const azi = dataPeste(0);
  const [viitoare, ultimele] = await Promise.all([
    prisma.specialService
      .findMany({ where: { date: { gte: azi } }, orderBy: [{ date: 'asc' }, { time: 'asc' }] })
      .catch(() => []),
    prisma.reminderLog.findMany({ orderBy: { sentAt: 'desc' }, take: 6 }).catch(() => []),
  ]);
  const maine = reamintirePentruMaine(viitoare);
  const fmt = (d: string) =>
    new Date(`${d}T12:00:00Z`).toLocaleDateString('ro-RO', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      timeZone: 'UTC',
    });

  return (
    <div className="container max-w-4xl py-10">
      <h1 className="font-display text-3xl text-burgundy">Slujbe speciale & reamintiri</h1>
      <p className="mt-1 text-sm text-ink-soft">
        Privegheri, sărbători, hramuri. Apar în aplicație la „Următoarea slujbă”, iar cu o zi înainte, seara pe la
        18:00, oamenii care au aplicația primesc: „Mâine … vă așteptăm cu drag!”.
      </p>

      <div className="mt-5 rounded-2xl border border-gold/40 bg-cream-card/50 p-4 text-sm">
        <p className="font-semibold text-navy">Reamintirea de diseară:</p>
        {maine ? (
          <p className="mt-1 text-ink">
            <strong>{maine.title}</strong> — {maine.body}
          </p>
        ) : (
          <p className="mt-1 text-ink-muted">Mâine nu e nimic de anunțat (nu se trimite nimic).</p>
        )}
      </div>

      <h2 className="mt-8 font-display text-xl text-burgundy">Adaugă o slujbă</h2>
      <div className="mt-3">
        <SlujbeForm adminKey={searchParams.key} />
      </div>

      <h2 className="mt-8 font-display text-xl text-burgundy">Slujbe speciale programate</h2>
      {viitoare.length === 0 ? (
        <p className="mt-2 text-sm text-ink-soft">Nicio slujbă specială programată.</p>
      ) : (
        <ul className="mt-3 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-white">
          {viitoare.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
              <div>
                <p className="font-medium text-navy">
                  {s.name} · ora {s.time}
                </p>
                <p className="text-[12px] text-ink-soft">
                  {fmt(s.date)}
                  {s.place ? ` · ${s.place}` : ''}
                </p>
              </div>
              <StergeSlujba id={s.id} adminKey={searchParams.key} />
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-8 font-display text-xl text-burgundy">Programul săptămânal</h2>
      <p className="mt-1 text-[12px] text-ink-soft">
        Reamintire automată, cu o zi înainte, pentru Sfânta Liturghie și Sfântul Maslu.
      </p>
      <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {WEEK.map((w) => (
          <li key={w.day} className="rounded-xl border border-border bg-white px-4 py-2.5 text-sm">
            <span className="font-semibold text-navy">{w.day}:</span>{' '}
            {w.services.map((s) => `${s.time} ${s.name}${s.place ? ` (${s.place})` : ''}`).join(' · ')}
          </li>
        ))}
      </ul>

      {ultimele.length > 0 && (
        <>
          <h2 className="mt-8 font-display text-xl text-burgundy">Reamintiri trimise</h2>
          <ul className="mt-3 space-y-1 text-sm text-ink-muted">
            {ultimele.map((r) => (
              <li key={r.key}>
                {r.sentAt.toLocaleString('ro-RO', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                  timeZone: 'Europe/Bucharest',
                })}{' '}
                — {r.title} · la {r.sent} telefoane
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

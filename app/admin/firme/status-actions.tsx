'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type StatusExtra = { sursaSemnat?: string };

const NEXT: Record<string, { label: string; status: string; extra?: StatusExtra }[]> = {
  generat: [
    { label: 'Primit pe WhatsApp', status: 'semnat', extra: { sursaSemnat: 'whatsapp' } },
    { label: 'Primit pe e-mail', status: 'semnat', extra: { sursaSemnat: 'email' } },
    { label: 'Plătit', status: 'platit' },
    { label: 'Anulează', status: 'anulat' },
  ],
  semnat: [
    { label: 'Marchează plătit', status: 'platit' },
    { label: 'Anulează', status: 'anulat' },
  ],
  platit: [{ label: 'Înapoi la „semnat”', status: 'semnat' }],
  anulat: [{ label: 'Reactivează', status: 'generat' }],
};

/** Butoanele de status din admin → Contracte firme. */
export function StatusActions({ id, status, adminKey }: { id: number; status: string; adminKey?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const go = async (st: string, extra?: StatusExtra) => {
    if (st === 'anulat' && !confirm('Sigur anulați acest contract?')) return;
    setBusy(true);
    const q = adminKey ? `?key=${encodeURIComponent(adminKey)}` : '';
    await fetch(`/api/admin/firme/${id}${q}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: st, ...(extra || {}) }),
    });
    setBusy(false);
    router.refresh();
  };
  const sterge = async () => {
    if (!confirm('Ștergeți DEFINITIV acest contract? Nu se mai poate recupera.')) return;
    setBusy(true);
    const q = adminKey ? `?key=${encodeURIComponent(adminKey)}` : '';
    await fetch(`/api/admin/firme/${id}${q}`, { method: 'DELETE' });
    setBusy(false);
    router.refresh();
  };
  return (
    <div className="flex flex-wrap gap-1.5">
      {status === 'anulat' && (
        <button
          type="button"
          disabled={busy}
          onClick={sterge}
          className="rounded-full bg-red-600 px-3 py-1 text-[12px] font-semibold text-white ring-1 ring-red-600 hover:bg-red-700 disabled:opacity-50"
        >
          Șterge definitiv
        </button>
      )}
      {(NEXT[status] || []).map((a) => (
        <button
          key={a.label}
          type="button"
          disabled={busy}
          onClick={() => go(a.status, a.extra)}
          className={`rounded-full px-3 py-1 text-[12px] font-semibold ring-1 transition disabled:opacity-50 ${
            a.status === 'platit'
              ? 'bg-emerald-600 text-white ring-emerald-600 hover:bg-emerald-700'
              : a.status === 'anulat'
                ? 'text-red-700 ring-red-200 hover:bg-red-50'
                : 'text-navy ring-gold/50 hover:bg-cream-card'
          }`}
        >
          {a.label}
        </button>
      ))}
    </div>
  );
}

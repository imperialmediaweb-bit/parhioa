'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const SUGESTII = [
  'Priveghere',
  'Sf. Maslu',
  'Sfânta Liturghie',
  'Vecernie',
  'Taina Spovedaniei',
  'Sfințirea Aghiasmei',
];

export function SlujbeForm({ adminKey }: { adminKey?: string }) {
  const router = useRouter();
  const [date, setDate] = useState('');
  const [time, setTime] = useState('18:00');
  const [name, setName] = useState('Priveghere');
  const [place, setPlace] = useState('');
  const [notify, setNotify] = useState(true);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const q = adminKey ? `?key=${encodeURIComponent(adminKey)}` : '';
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const res = await fetch(`/api/admin/slujbe${q}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, time, name, place, notify }),
    });
    const d = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) return setMsg(d.error || 'Nu s-a putut salva.');
    setMsg(
      d.notificari
        ? `Adăugată. Anunț trimis acum pe ${d.notificari.sent} telefoane; reamintire și cu o zi înainte, seara.`
        : 'Adăugată. Oamenii primesc reamintire cu o zi înainte, seara.',
    );
    setDate('');
    router.refresh();
  };
  const inp =
    'w-full rounded-xl border border-gold/40 bg-white px-3 py-2.5 text-[15px] outline-none focus:border-burgundy';
  return (
    <form
      onSubmit={add}
      className="grid grid-cols-1 gap-3 rounded-2xl border border-gold/40 bg-gradient-to-br from-white to-cream-card p-4 sm:grid-cols-2"
    >
      <label className="block">
        <span className="text-[13px] font-semibold text-navy">Data</span>
        <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} className={inp} />
      </label>
      <label className="block">
        <span className="text-[13px] font-semibold text-navy">Ora</span>
        <input type="time" required value={time} onChange={(e) => setTime(e.target.value)} className={inp} />
      </label>
      <label className="block sm:col-span-2">
        <span className="text-[13px] font-semibold text-navy">Slujba</span>
        <input list="sugestii-slujbe" required value={name} onChange={(e) => setName(e.target.value)} className={inp} />
        <datalist id="sugestii-slujbe">
          {SUGESTII.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      </label>
      <label className="block sm:col-span-2">
        <span className="text-[13px] font-semibold text-navy">Locul (opțional)</span>
        <input
          value={place}
          onChange={(e) => setPlace(e.target.value)}
          placeholder="implicit: Biserica „Buna-Vestire”"
          className={inp}
        />
      </label>
      <label className="sm:col-span-2 flex items-center gap-2.5 text-[14px] text-navy">
        <input
          type="checkbox"
          checked={notify}
          onChange={(e) => setNotify(e.target.checked)}
          className="h-5 w-5 accent-burgundy"
        />
        Anunță acum pe telefoane (notificare în aplicație)
      </label>
      <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
        <button
          disabled={busy}
          className="rounded-full bg-burgundy px-6 py-2.5 text-sm font-semibold text-cream disabled:opacity-60"
        >
          + Adaugă slujba
        </button>
        {msg && <span className="text-sm text-ink-muted">{msg}</span>}
      </div>
    </form>
  );
}

export function StergeSlujba({ id, adminKey }: { id: number; adminKey?: string }) {
  const router = useRouter();
  const q = adminKey ? `?key=${encodeURIComponent(adminKey)}` : '';
  return (
    <button
      type="button"
      onClick={async () => {
        if (!confirm('Ștergeți această slujbă?')) return;
        await fetch(`/api/admin/slujbe/${id}${q}`, { method: 'DELETE' });
        router.refresh();
      }}
      className="rounded-full px-3 py-1 text-[12px] font-semibold text-red-700 ring-1 ring-red-200 hover:bg-red-50"
    >
      Șterge
    </button>
  );
}

'use client';

import { useRef, useState } from 'react';
import { UploadCloud, Loader2, CheckCircle2, Camera } from 'lucide-react';
import { errorMessage } from '@/lib/errors';

/** Încărcarea contractului semnat și ștampilat (PDF sau poză de pe telefon). */
export function SignedUpload({ token, already }: { token: string; already: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(already);
  const [err, setErr] = useState<string | null>(null);
  const [name, setName] = useState<string | null>(null);

  const send = async (file: File) => {
    setErr(null);
    setName(file.name);
    if (file.size > 12 * 1024 * 1024) {
      setErr('Fișierul e prea mare (maxim 12 MB).');
      return;
    }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`/api/firme/contract/${token}/upload`, { method: 'POST', body: fd });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error || 'Încărcarea nu a reușit.');
      setDone(true);
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-800">
        <p className="flex items-center gap-2 font-semibold">
          <CheckCircle2 className="h-5 w-5" /> Contractul semnat a fost primit. Mulțumim!
        </p>
        <p className="mt-1 text-sm">
          Părintele a fost anunțat. Dacă e nevoie, puteți încărca din nou o variantă mai clară.
        </p>
        <button
          type="button"
          onClick={() => setDone(false)}
          className="mt-3 text-sm font-semibold underline underline-offset-4"
        >
          Încarc altă variantă
        </button>
      </div>
    );
  }

  return (
    <div>
      <input
        ref={input}
        type="file"
        accept="application/pdf,image/jpeg,image/png,image/heic,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) send(file);
          e.target.value = '';
        }}
      />
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const file = e.dataTransfer.files?.[0];
          if (file) send(file);
        }}
        disabled={busy}
        className="flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-gold/60 bg-cream/60 px-5 py-9 text-center transition hover:border-burgundy hover:bg-white disabled:opacity-70"
      >
        {busy ? (
          <Loader2 className="h-9 w-9 animate-spin text-burgundy" />
        ) : (
          <UploadCloud className="h-9 w-9 text-burgundy" />
        )}
        <span className="font-display text-lg text-navy">
          {busy ? `Se încarcă ${name ?? ''}…` : 'Încărcați contractul semnat'}
        </span>
        <span className="flex items-center gap-1.5 text-[13px] text-ink-muted">
          <Camera className="h-4 w-4" /> PDF scanat sau poză clară de pe telefon · maxim 12 MB
        </span>
      </button>
      {err && <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">{err}</p>}
    </div>
  );
}

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Loader2, CheckCircle2, AlertTriangle, FileSignature } from 'lucide-react';
import { bancaDinIban } from '@/lib/banci';
import { errorMessage } from '@/lib/errors';

/** Prețul cărămizii și al paletului, ca în anunțul parohiei. */
export const PRET_CARAMIDA = 2.9;
export const PALET = { buc: 480, lei: 1392 };

const PRESETS = [
  { lei: 1392, label: '1 palet', sub: '480 cărămizi' },
  { lei: 2784, label: '2 paleți', sub: '960 cărămizi' },
  { lei: 6960, label: '5 paleți', sub: '2.400 cărămizi' },
  { lei: 13920, label: '10 paleți', sub: '4.800 cărămizi' },
];

const FUNCTII = ['administrator', 'director general', 'director', 'asociat unic', 'președinte CA'];

type F = {
  cui: string;
  cif: string;
  denumire: string;
  regCom: string;
  localitate: string;
  judet: string;
  strada: string;
  numar: string;
  iban: string;
  banca: string;
  reprezentant: string;
  functie: string;
  email: string;
  telefon: string;
  suma: string;
};

const EMPTY: F = {
  cui: '',
  cif: '',
  denumire: '',
  regCom: '',
  localitate: '',
  judet: '',
  strada: '',
  numar: '',
  iban: '',
  banca: '',
  reprezentant: '',
  functie: 'administrator',
  email: '',
  telefon: '',
  suma: '1392',
};

function Field({
  label,
  value,
  onChange,
  placeholder,
  required,
  type = 'text',
  hint,
  className = '',
  auto,
  autoComplete,
  name,
  inputMode,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  required?: boolean;
  type?: string;
  hint?: string;
  className?: string;
  auto?: boolean;
  autoComplete?: string;
  name?: string;
  inputMode?: 'numeric' | 'text' | 'email' | 'tel';
}) {
  return (
    <label className={`block min-w-0 ${className}`}>
      <span className="flex items-center gap-1.5 text-[13px] font-semibold text-navy">
        {label}
        {required && <span className="text-burgundy">*</span>}
        {auto && value && (
          <span className="ml-auto rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
            de la ANAF
          </span>
        )}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        autoComplete={autoComplete}
        name={name}
        inputMode={inputMode}
        className="mt-1 w-full min-w-0 rounded-xl border border-gold/40 bg-white px-3.5 py-2.5 text-[15px] text-ink shadow-sm outline-none transition focus:border-burgundy focus:ring-2 focus:ring-burgundy/15"
      />
      {hint && <span className="mt-1 block text-[11.5px] text-ink-soft">{hint}</span>}
    </label>
  );
}

export function ContractForm() {
  const router = useRouter();
  const [f, setF] = useState<F>(EMPTY);
  const [fromAnaf, setFromAnaf] = useState(false);
  const [looking, setLooking] = useState(false);
  const [anafMsg, setAnafMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [gdpr, setGdpr] = useState(false);
  const [hp, setHp] = useState('');
  const set = (k: keyof F) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  const lookup = async () => {
    const cui = f.cui.replace(/\D/g, '');
    if (cui.length < 2) {
      setAnafMsg({
        ok: false,
        text: /[a-zA-Z]{3,}/.test(f.cui)
          ? 'Aici se scrie CUI-ul (codul fiscal, doar cifre), nu numele firmei. Îl găsiți pe orice factură a firmei.'
          : 'Scrieți CUI-ul firmei (doar cifrele).',
      });
      return;
    }
    setLooking(true);
    setAnafMsg(null);
    try {
      const res = await fetch(`/api/firme/anaf?cui=${cui}`);
      const d = await res.json();
      if (d.found) {
        const a = d.firma;
        setF((p) => ({
          ...p,
          cif: a.cif,
          denumire: a.denumire,
          regCom: a.regCom,
          localitate: a.localitate,
          judet: a.judet,
          strada: a.strada,
          numar: a.numar,
          iban: a.iban || p.iban,
          telefon: p.telefon || a.telefon,
        }));
        setFromAnaf(true);
        setAnafMsg({
          ok: a.activa,
          text: a.activa
            ? `Am găsit firma: ${a.denumire}. Verificați datele și completați administratorul.`
            : `Atenție: ANAF arată firma ${a.denumire} ca inactivă.`,
        });
      } else {
        setAnafMsg({ ok: false, text: d.error || 'Nu am găsit acest CUI la ANAF. Completați datele de mână.' });
      }
    } catch {
      setAnafMsg({ ok: false, text: 'ANAF nu răspunde acum. Completați datele de mână.' });
    } finally {
      setLooking(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);
    if (!gdpr) {
      setErr('Bifați acordul pentru folosirea datelor în contract.');
      return;
    }
    setSending(true);
    try {
      const res = await fetch('/api/firme/contract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...f, cui: f.cif || f.cui, website: hp }),
      });
      const d = await res.json();
      if (!res.ok || !d.token) throw new Error(d.error || 'Nu am putut genera contractul.');
      router.push(`/firme/contract/${d.token}?nou=1`);
    } catch (e) {
      setErr(errorMessage(e));
      setSending(false);
    }
  };

  const sumaNum = Number(f.suma.replace(/\D/g, '')) || 0;
  const caramizi = Math.floor(sumaNum / PRET_CARAMIDA);

  return (
    <form onSubmit={submit} className="space-y-7">
      {/* 1. CUI → ANAF */}
      <div className="rounded-2xl border border-gold/35 bg-gradient-to-br from-cream-card via-white to-cream-card p-5 sm:p-6">
        <p className="font-ceremonial text-[11px] uppercase tracking-[0.2em] text-burgundy">Pasul 1 · Firma</p>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
          <Field
            label="CUI firmă"
            name="cui"
            autoComplete="off"
            inputMode="numeric"
            value={f.cui}
            onChange={(v) => {
              set('cui')(v);
              setFromAnaf(false);
            }}
            placeholder="ex. 12345678"
            required
            className="sm:flex-1"
          />
          <button
            type="button"
            onClick={lookup}
            disabled={looking}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-burgundy px-5 text-sm font-semibold text-cream transition hover:bg-burgundy-dark disabled:opacity-60"
          >
            {looking ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Caută la ANAF
          </button>
        </div>
        {anafMsg && (
          <p className={`mt-3 flex items-start gap-2 text-sm ${anafMsg.ok ? 'text-emerald-700' : 'text-amber-700'}`}>
            {anafMsg.ok ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            {anafMsg.text}
          </p>
        )}

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            label="Denumirea firmei"
            name="organization"
            autoComplete="organization"
            value={f.denumire}
            onChange={set('denumire')}
            required
            auto={fromAnaf}
            className="sm:col-span-2"
          />
          <Field
            label="Cod fiscal (C.I.F.)"
            value={f.cif}
            onChange={set('cif')}
            auto={fromAnaf}
            placeholder="RO12345678"
          />
          <Field
            label="Nr. Registrul Comerțului"
            value={f.regCom}
            onChange={set('regCom')}
            auto={fromAnaf}
            placeholder="J07/123/2015"
          />
          <Field label="Localitatea" value={f.localitate} onChange={set('localitate')} auto={fromAnaf} />
          <Field label="Județul" value={f.judet} onChange={set('judet')} auto={fromAnaf} />
          <Field label="Strada" value={f.strada} onChange={set('strada')} auto={fromAnaf} />
          <Field label="Număr" value={f.numar} onChange={set('numar')} auto={fromAnaf} />
          <Field
            label="Contul bancar al firmei (IBAN)"
            value={f.iban}
            onChange={(val) =>
              setF((p) => {
                // banca se completează singură din IBAN (dacă nu a scris-o deja altfel)
                const b = bancaDinIban(val);
                const prevAuto = !p.banca || p.banca === bancaDinIban(p.iban);
                return { ...p, iban: val, banca: b && prevAuto ? b : p.banca };
              })
            }
            placeholder="RO.."
          />
          <Field
            label="Banca"
            value={f.banca}
            onChange={set('banca')}
            placeholder="se completează din IBAN"
            hint={f.banca && f.banca === bancaDinIban(f.iban) ? 'Completată automat din IBAN.' : undefined}
          />
        </div>
      </div>

      {/* 2. Reprezentant + contact */}
      <div className="rounded-2xl border border-gold/35 bg-white p-5 sm:p-6">
        <p className="font-ceremonial text-[11px] uppercase tracking-[0.2em] text-burgundy">
          Pasul 2 · Reprezentant și contact
        </p>
        <p className="mt-1 text-[13px] text-ink-muted">
          ANAF nu publică administratorul — îl scrieți dumneavoastră, apare în contract.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            label="Reprezentant legal (nume și prenume)"
            value={f.reprezentant}
            onChange={set('reprezentant')}
            placeholder="ex. Popescu Ion"
          />
          <label className="block min-w-0">
            <span className="text-[13px] font-semibold text-navy">Calitatea</span>
            <select
              value={f.functie}
              onChange={(e) => set('functie')(e.target.value)}
              className="mt-1 w-full rounded-xl border border-gold/40 bg-white px-3.5 py-2.5 text-[15px] text-ink shadow-sm outline-none focus:border-burgundy"
            >
              {FUNCTII.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <Field
            label="E-mail"
            type="email"
            name="email"
            autoComplete="email"
            value={f.email}
            onChange={set('email')}
            required
            placeholder="contabilitate@firma.ro"
            hint="Aici primiți contractul PDF și linkul personal."
          />
          <Field
            label="Telefon"
            type="tel"
            name="tel"
            autoComplete="tel"
            value={f.telefon}
            onChange={set('telefon')}
            placeholder="07xx xxx xxx"
          />
        </div>
      </div>

      {/* 3. Suma */}
      <div className="rounded-2xl border border-gold/35 bg-white p-5 sm:p-6">
        <p className="font-ceremonial text-[11px] uppercase tracking-[0.2em] text-burgundy">
          Pasul 3 · Suma sponsorizării
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {PRESETS.map((p) => {
            const on = sumaNum === p.lei;
            return (
              <button
                type="button"
                key={p.lei}
                onClick={() => set('suma')(String(p.lei))}
                className={`rounded-xl border px-3 py-3 text-left transition ${
                  on
                    ? 'border-burgundy bg-burgundy text-cream shadow-lg'
                    : 'border-gold/40 bg-cream/60 hover:border-burgundy/60'
                }`}
              >
                <span className="block font-display text-lg leading-tight">{p.lei.toLocaleString('ro-RO')} lei</span>
                <span className={`block text-[11.5px] ${on ? 'text-cream/80' : 'text-ink-soft'}`}>
                  {p.label} · {p.sub}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:gap-4">
          <Field
            label="Altă sumă (lei)"
            value={f.suma}
            onChange={(v) => set('suma')(v.replace(/[^\d]/g, ''))}
            required
            className="sm:w-60"
          />
          {caramizi > 0 && (
            <p className="pb-2.5 text-sm text-ink-muted">
              ≈ <strong className="text-burgundy">{caramizi.toLocaleString('ro-RO')} cărămizi</strong> pentru zidurile
              bisericii
            </p>
          )}
        </div>
      </div>

      {/* capcană pentru roboți */}
      <input
        type="text"
        value={hp}
        onChange={(e) => setHp(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden
      />

      <label className="flex items-start gap-3 text-[13px] text-ink-muted">
        <input
          type="checkbox"
          checked={gdpr}
          onChange={(e) => setGdpr(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-burgundy"
        />
        <span>
          Sunt de acord ca datele firmei să fie folosite de Parohia „Sfânta Cuvioasă Teodora de la Sihla” pentru
          întocmirea contractului de sponsorizare și pentru evidențele contabile.
        </span>
      </label>

      {err && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">{err}</p>}

      <button
        type="submit"
        disabled={sending}
        className="group inline-flex w-full min-h-[58px] items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-burgundy via-burgundy-light to-burgundy px-8 font-ceremonial text-[13px] uppercase tracking-[0.18em] text-cream shadow-[0_18px_40px_-14px_rgba(129,35,27,0.7)] transition hover:brightness-110 disabled:opacity-60"
      >
        {sending ? <Loader2 className="h-5 w-5 animate-spin" /> : <FileSignature className="h-5 w-5" />}
        Generează contractul completat
      </button>
      <p className="text-center text-[12px] text-ink-soft">
        Primiți imediat contractul PDF, completat. Îl semnați, îl ștampilați și ni-l trimiteți înapoi.
      </p>
    </form>
  );
}

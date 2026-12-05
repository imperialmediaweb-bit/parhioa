'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';

const ITEMS = [
  { href: '/admin', label: 'Panou' },
  { href: '/admin/donatii', label: 'Donații' },
  { href: '/admin/firme', label: 'Contracte firme' },
  { href: '/admin/slujbe', label: 'Slujbe speciale' },
  { href: '/admin/agenda', label: 'Agenda' },
  { href: '/admin/anunturi', label: 'Anunțuri' },
  { href: '/admin/blog', label: 'Blog' },
  { href: '/admin/media', label: 'Imagini' },
];

/** Meniul adminului, pe toate paginile (păstrează ?key= dacă e în adresă). */
export function AdminNav() {
  const path = usePathname() || '';
  const key = useSearchParams()?.get('key');
  const q = key ? `?key=${encodeURIComponent(key)}` : '';
  return (
    <nav className="sticky top-0 z-40 border-b border-gold/30 bg-cream/95 backdrop-blur">
      <div className="container flex gap-1.5 overflow-x-auto py-2.5 text-sm">
        {ITEMS.map((it) => {
          const on = it.href === '/admin' ? path === '/admin' : path.startsWith(it.href);
          return (
            <Link
              key={it.href}
              href={`${it.href}${q}`}
              className={`whitespace-nowrap rounded-full px-3.5 py-1.5 font-medium transition ${
                on ? 'bg-burgundy text-cream' : 'text-navy hover:bg-cream-card'
              }`}
            >
              {it.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

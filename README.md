# Parohia „Sfânta Cuvioasă Teodora de la Sihla” – Botoșani

Site-ul parohiei: program de slujbe, anunțuri, Sfintele Taine, donații pentru zidirea bisericii,
contracte de sponsorizare pentru firme și aplicație instalabilă (PWA) cu notificări.

Producție: <https://parohiasfteodoradelasihla.ro>

## Stack

| Zonă        | Tehnologie                                                         |
| ----------- | ------------------------------------------------------------------ |
| Framework   | Next.js 15 (App Router, React Server Components), React 19, TS 5   |
| Date        | PostgreSQL + Prisma                                                |
| Stil        | Tailwind CSS, Framer Motion, React Three Fiber (macheta 3D)        |
| Media       | Cloudflare R2, Cloudinary                                          |
| Plăți       | Stripe (card, recurent) + transfer bancar                          |
| E-mail      | Resend                                                             |
| Notificări  | Web Push (VAPID) + service worker                                  |
| Găzduire    | Railway (Node 22, Nixpacks), Cloudflare în față                    |

## Pornire locală

```bash
nvm use               # Node 22
npm install
cp .env.example .env  # completează valorile
npx prisma migrate dev
npm run dev
```

## Comenzi

| Comandă                | Ce face                                     |
| ---------------------- | ------------------------------------------- |
| `npm run dev`          | server de dezvoltare                        |
| `npm run build`        | Prisma generate + build de producție        |
| `npm run lint`         | ESLint (config `next/core-web-vitals` + TS) |
| `npm run typecheck`    | `tsc --noEmit`                              |
| `npm run format:check` | Prettier                                    |
| `npm run import:wp`    | import unic din vechiul WordPress           |

Build-ul de producție eșuează la orice eroare de tipuri sau de lint.

## Structură

```
app/                 rute (pagini publice, /admin, /api)
components/          UI: site/, taine/, firme/, ui/, magicui/
lib/                 logică de domeniu, acces la date, integrări
middleware.ts        Content-Security-Policy cu nonce per cerere
prisma/              schema și migrări
public/              fișiere statice, service worker, manifest
scripts/             scripturi de migrare rulate manual
types/               declarații pentru API-uri de browser
```

## Securitate

- **Headere**: CSP strictă cu nonce și `strict-dynamic`, HSTS (2 ani), `X-Frame-Options: DENY`,
  `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP. `X-Powered-By` dezactivat.
- **Admin**: cookie de sesiune `__Host-`, `HttpOnly`, `Secure`, `SameSite=Strict`, semnat HMAC-SHA256
  și cu expirare la 12 ore; comparații în timp constant; limită de încercări la autentificare.
- **API public**: limitare de rată per IP, validare și sanitizare a intrărilor, câmp-capcană pentru roboți.
- **Încărcări**: tipul fișierului se stabilește după semnătura binară, nu după extensie sau MIME-ul declarat.
- **Push**: sunt acceptate doar endpoint-urile serviciilor oficiale (FCM, Mozilla, Apple, Windows).
- **Plăți**: webhook-urile Stripe sunt verificate prin semnătură.
- **Dependențe**: `npm audit --omit=dev` fără vulnerabilități.
- Raportarea problemelor de securitate: [`/.well-known/security.txt`](public/.well-known/security.txt).

Secretele se țin doar în variabilele de mediu ale Railway; `.env` nu se versionează.

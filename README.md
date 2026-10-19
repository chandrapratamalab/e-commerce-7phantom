# 7PHANTOM — Digital Gaming E-Commerce (Crypto)

E-commerce produk digital gaming & jasa dengan pembayaran crypto (NOWPayments) dan sistem wallet. Spesifikasi produk/backend ada di [PRD-MASTER.md](./PRD-MASTER.md); spesifikasi frontend (halaman, komponen, dummy data) ada di [PRD-FRONTEND.md](./PRD-FRONTEND.md).

> Status: **landing + auth + catalog + product detail implemented** - dark storefront, login/register mock flows, URL-driven catalog with search/category/price/sort, product buy panel, mock data layer, dan fee module sudah berjalan. Wallet, checkout, orders, admin, serta legal pages belum diimplementasikan.

## Tech Stack

| Area | Teknologi |
|---|---|
| Framework | Next.js 16 (App Router, TypeScript, `src/`) |
| UI | Tailwind CSS v4 + shadcn/ui (Base UI, style `base-nova`) |
| Backend/Data | Supabase (PostgreSQL, Auth, Storage, RLS) |
| Auth | Supabase Auth — Email + Discord OAuth |
| Payment | NOWPayments — Invoice API, IPN, AML/Sanctions API |
| Validation | Zod |
| CLI | Supabase CLI (dev dependency) |

## Getting Started

```bash
# 1. Install dependency
npm install

# 2. Buat env lokal dari template
#    (PowerShell)
Copy-Item .env.example .env.local
#    (bash)
# cp .env.example .env.local

# 3. Isi kredensial Supabase + NOWPayments di .env.local

# 4. Jalankan dev server
npm run dev
```

Buka http://localhost:3000.

## Supabase

```bash
npx supabase login
npx supabase link --project-ref <project-ref>
# opsional: jalankan stack lokal (butuh Docker)
npx supabase start
# dorong migration ke project
npx supabase db push
```

- Konfigurasi lokal: `supabase/config.toml`
- Migration: `supabase/migrations/`
- Aktifkan provider **Discord** di Supabase Dashboard → Authentication → Providers.

## Scripts

| Command | Deskripsi |
|---|---|
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Jalankan hasil build |
| `npm run lint` | ESLint |

## Struktur

```
src/
  app/(store)/           # landing + catalog + product detail + storefront routes
  app/(auth)/            # login, register, auth error
  components/            # layout, store, auth, ui primitives
  actions/               # server actions (mock coupon validation)
  lib/
    data/                # mock adapter + fixtures
    fees.ts              # fee calculations
    supabase/            # client.ts, server.ts, admin.ts
    utils.ts             # cn()
supabase/                # config + migrations
scripts/                 # mock SVG generator
public/mock/             # local product/category art
```

## Catatan

- `.env.local` tidak di-commit; gunakan `.env.example` sebagai acuan variabel.
- Memakai API key Supabase versi baru: `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (browser) dan `SUPABASE_SECRET_KEY` (server-only, bypass RLS — jangan diberi prefix `NEXT_PUBLIC_`).
- `SUPABASE_JWKS_URL` opsional, hanya untuk verifikasi JWT manual (mis. `jose`). Client Supabase tidak membutuhkannya; nilainya `<project-url>/auth/v1/.well-known/jwks.json`.
- IPN NOWPayments selalu diverifikasi ulang via API sebelum status pembayaran dipercaya.
- Jika `npx shadcn ...` gagal dengan `EALLOWSCRIPTS` (efek setting `allow-scripts` di `.npmrc` user yang ikut ter-inject oleh `npx`), jalankan dengan userconfig kosong:

  ```powershell
  $env:npm_config_userconfig = "$env:TEMP\empty-npmrc"
  npx shadcn@latest add <component>
  ```

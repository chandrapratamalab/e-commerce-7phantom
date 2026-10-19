# AGENTS.md

Global e-commerce for digital gaming goods/services: Next.js 16 (App Router, `src/`), Supabase, NOWPayments, USD pricing, wallet with fee incentive.

- [PRD-MASTER.md](./PRD-MASTER.md) - source of truth for business rules, backend architecture, and DB schema (section 6).
- [PRD-FRONTEND.md](./PRD-FRONTEND.md) - source of truth for routes, content, and mock fixtures.
- [DESIGN.md](./DESIGN.md) - implemented visual system: tokens, type, components, and guardrails.
- Current state: the landing page (`/`), auth screens (`/login`, `/register`, `/auth/error`), the catalog (`/products`), and product detail (`/products/[slug]`) are implemented in the "Phantom Terminal" system. Wallet, payment, orders, and admin are not built yet.

## Commands

- `npm run dev` - Next dev server (Turbopack)
- `npm run build` - production build; it also runs the TypeScript check, so use it as typecheck
- `npm run lint` - ESLint (flat config)
- `node scripts/generate-mock-assets.mjs` - regenerate the 22 product/category SVGs in `public/mock/` (do not hand-edit them)
- No test suite or CI is configured. Do not invent a test command.

## Environment

- Copy `.env.example` to `.env.local` and fill values; `.env.local` is gitignored.
- Supabase uses the new API keys: `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (browser) and `SUPABASE_SECRET_KEY` (server only, never add `NEXT_PUBLIC_`). Legacy `ANON_KEY` / `SERVICE_ROLE_KEY` names are not used.
- Use the existing clients: `src/lib/supabase/client.ts` (browser), `server.ts` (RSC/actions/routes), `admin.ts` (secret key, bypasses RLS, server only).
- `SUPABASE_JWKS_URL` is optional and unused unless manual JWT verification is added.
- `npx supabase start` requires Docker; `link` / `db push` against a hosted project do not.

## Framework / tooling gotchas

- Next 16 replaced `middleware.ts` with `src/proxy.ts` exporting `function proxy`. The `middleware.ts` path in PRD-MASTER section 5 is outdated - do not add it.
- `next.config.ts` enables `cacheComponents` and `partialPrefetching`: use `'use cache'` (+ `cacheLife` / `cacheTag`) for public data, and wrap components that read cookies/session in `<Suspense>`.
- Tailwind v4 is wired through the `@tailwindcss/turbopack` loader in `next.config.ts`; there is no PostCSS config.
- shadcn/ui v4 is Base UI-based: primitives take `render={<Link ... />}` / `render={<Button ... />}` instead of Radix `asChild`. Generated primitives import `cn` from the `cn` package.
- Add UI components with `npx shadcn@latest add <component>`. If it fails with `EALLOWSCRIPTS`, run it with an empty npm userconfig first:
  `$env:npm_config_userconfig = "$env:TEMP\empty-npmrc"; npx shadcn@latest add <component>`
- `next/image` rejects local SVGs by default; mock art must keep `unoptimized` (see `src/components/store/product-card.tsx`).
- Theme is dark-only: `.dark` is always on `<html>`. `--accent` is shadcn's hover surface; cyan is `--info` (`text-info`), despite PRD-FRONTEND's token table naming `--accent` cyan.
- Use `BRAND` (`src/lib/constants.ts`) and `BrandMark`; never hardcode the "7PHANTOM" wordmark.
- Import alias: `@/*` -> `src/*`.
- Headless Chrome on Windows lays out at a desktop minimum even with `--window-size=390`; verify the 390px breakpoint inside a 390px iframe (or use Playwright).

## Frontend & data

- Storefront lives under `src/app/(store)`: `/` is `(store)/page.tsx`; shell is `(store)/layout.tsx` plus root `layout.tsx`.
- Never import fixtures into components. Query the adapter in `src/lib/data` (`getCategories`, `getFeaturedProducts`, `getProducts`, `getCatalog`, `getFeeConfig`, `getDemoAccount`).
- Mock seed lives in `src/lib/data/mock/fixtures.ts` (16 products, 6 categories, fees, demo account, `SALES_COUNTS` for the catalog's "Most selling" order). Public queries are `'use cache'` + tagged (`products`, `categories`, `settings`, `account`); revalidate those tags after future mutations.
- Format money with `formatUsd` (`src/lib/format.ts`) and use tabular nums for amounts.
- Never signal status by color alone; pair `success` / `warning` / `danger` with a label or icon.
- Auth screens live under `src/app/(auth)` (`/login`, `/register`, `/auth/error`). They are mock-only: no email is sent and no real session exists; demo roles are stored in `localStorage` at `7phantom:demo-role`. Use `safeNextPath` / `withNext` from `src/lib/auth.ts` for `?next=`; keep auth pages `noindex` and keep links to unbuilt legal routes on `prefetch={false}`.
- Catalog lives under `src/app/(store)/products` (index) and `[slug]` (detail). The index is URL-driven: `q`, `category`, `minPrice`/`maxPrice`, `sort`, and `page` are parsed by `src/lib/catalog.ts`; `getCatalog` handles search, category/price filtering, query-aware category counts, the sales-based "Most selling" sort, and pagination. Search is a 300ms-debounced client field; category/price filters are server links. Filtered/search URLs are `noindex`; page size is 12.
- Product detail lives under `src/app/(store)/products/[slug]`, statically generated for active products; inactive/unknown slugs render `(store)/not-found.tsx`. The BuyPanel reads the demo role via `useDemoRole`, validates coupons through `src/actions/coupons.ts`, and creates mock orders only - it does not take payment or mutate the wallet balance.

## Product invariants (from PRD-MASTER.md)

- Fee math is the business model; `src/lib/fees.ts` is the single implementation:
  - Wallet top-up: 3% added on top (pay $103 to credit $100).
  - Direct crypto purchase: 5% added on top of subtotal (product $100 -> pay $105).
  - Paying from wallet balance: 0% extra (the core incentive).
  - Coupons discount the subtotal before the purchase fee; snapshot `fee_percent`, `fee_amount`, and totals on the order.
- USD only. One order = one product x quantity; no cart.
- UI copy is English (global market). Always show the fee comparison (5% direct vs 3% top-up vs 0% wallet) transparently.
- NOWPayments: treat IPN payloads as hints only - re-verify payment status via the API before changing state. Processing must be idempotent (unique `payment_id` + `event_status`). Overpayment -> credit the difference to wallet; underpayment at expiry -> expire the order and credit the amount actually paid. Default invoice expiry is 20 minutes.
- Delivery is per product: `auto` allocates stock atomically (RPC `fulfill_order_auto`); `manual` goes to the admin queue. `auto` with no stock must fall back to the manual queue, never fail a paid order.
- Wallet balance, stock, and order-status mutations happen server-side only (secret-key client or SQL RPC). Every table needs RLS; `stock_items` must never be client-readable.
- Schema lives in `PRD-MASTER.md` section 6. Migrations go in `supabase/migrations/` (empty today): `npx supabase migration new <name>`, then `npx supabase db push`.

## Out of scope (Phase 1) - do not add

Cart/multi-item checkout, multi-currency, multi-language UI, automatic refunds, marketplace/multi-seller/reseller, subscriptions, native apps.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

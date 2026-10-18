# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Global retail gamers (16-35, US/EU/SEA) buying game keys, in-game currency, items, accounts, and boosting with crypto. Mobile-first, crypto-literate (USDT/USDC/BTC/ETH), price- and trust-sensitive. A solo owner/admin manages catalog, stock, fees, orders, and AML review from a desktop dashboard.

## Product Purpose

A crypto-native digital gaming marketplace with instant auto-delivery and a fee-saving wallet. Success means at least 60% of GMV through the wallet, at least 95% of paid orders fulfilled in under 15 seconds, transparent fees, and zero fund-loss incidents from payment webhooks.

## Positioning

Wallet-first fee engine: direct checkout +5%, wallet top-up +3%, wallet checkout 0% - a deliberate 2% incentive that makes repeat buyers cheaper and faster. One order = one product x quantity, priced in USD.

## Operating Context

Buyers browse on mobile, pay with crypto through NOWPayments, then receive codes instantly (auto stock) or from an admin queue (manual services). Admin manages products, batch stock, coupons, fees, fulfillment, and AML holds. Phase 1 is frontend only with deterministic mock data; no backend, real payments, or real auth yet.

## Capabilities and Constraints

- Screens: landing (built), catalog, product detail, login, wallet/top-up, crypto payment, orders, account, FAQ/legal, and admin dashboard/products/stock/orders/coupons/settings/payments/audit.
- Fee rules: top-up 3%, direct 5%, wallet 0%; fees snapshot on the order; coupons apply before the purchase fee.
- Order states: pending_payment, paid, fulfilling, fulfilled, expired, cancelled, on_hold. Payment states: waiting, confirming, paid, partially paid, expired, failed, hold.
- Constraints: USD only, English UI, no cart, no multi-currency, no multi-language, no automatic refunds, dark-only, account required, admin optimized for 1024px+.
- Stack: Next.js 16 App Router (`src/`), TypeScript strict, Tailwind v4, shadcn/ui v4 (Base UI), Supabase scaffolding (unused in mock mode), Zod, in-memory mock data.
- Accessibility: WCAG 2.1 AA, keyboard completion, reduced motion, no horizontal scroll at 375px.

## Brand Commitments

- Name: 7PHANTOM (working placeholder, single BRAND constant).
- Voice: direct, premium, crypto-native; English UI.
- Binding brief: dark gaming premium; obsidian surfaces, electric violet primary, cyan payment information, thin borders, calm rather than neon chaos; no theme toggle.

## Evidence on Hand

- Mock fixtures: 16 products, 6 categories, 14 orders, a wallet ledger ending at $100.92, coupons, payments, stock batches, and audit logs.
- Local SVG product/category art in `public/mock`; no real customers, testimonials, press, or benchmarks. Do not fabricate commercial claims.

## Product Principles

- The fee math is the product story; show it before asking for action.
- Trust through clarity: USD totals, status labels, delivery mode, and expiry are always visible.
- Wallet is the primary path; direct crypto remains a zero-friction fallback.
- Instant where possible, manual where necessary; never fail a paid order.
- Demo truth over invented proof: synthetic data is labeled, claims stay factual.

## Accessibility & Inclusion

WCAG 2.1 AA; mobile 375px; keyboard-only completion; reduced motion; status never communicated by color alone.

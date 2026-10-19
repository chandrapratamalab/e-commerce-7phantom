---
version: 1
slug: "src-app-store-products-slug-page-tsx"
primary_target: "src/app/(store)/products/[slug]/page.tsx"
related_targets: ["src/components/store/buy-panel.tsx","src/components/store/product-mobile-buy-bar.tsx","src/app/(store)/products/[slug]/loading.tsx","src/app/(store)/not-found.tsx"]
---

# Product detail — `/products/[slug]`

**Scope:** product detail and buy panel. **Mode:** Persuade, with Operate controls in the buy flow.

**Audience:** logged-in retail buyers arriving from a drop card; guests are sent through login and returned with `?next=`. **Job:** understand the drop, stock and delivery, compare direct crypto with the wallet, apply a coupon, and create a mock order. **Proof:** product art and description, stock/delivery labels, transparent fee comparison, demo wallet balance, coupon validation, and a mock order receipt. **Constraints:** static for active products; inactive or unknown slugs go to the store not-found; USD-only; no real payment or balance mutation; demo session in `localStorage`; no cart; WCAG AA.

**Direction:** inherits `DESIGN.md` (Phantom Terminal). Split gallery and sticky buy panel on desktop, a fixed mobile buy bar, hairline fee comparison, and the same violet/ivory/cyan material. No new visual world or tokens.

**States:** guest, demo customer/admin, service (made to order), sold out, low stock, invalid/exhausted/expired coupon, wallet insufficient, mock order created.

**Unresolved:** none.

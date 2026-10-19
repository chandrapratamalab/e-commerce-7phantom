---
version: 1
slug: "src-app-store-products-page-tsx"
primary_target: "src/app/(store)/products/page.tsx"
related_targets: ["src/components/store/catalog-search.tsx","src/components/store/catalog-sort.tsx","src/components/store/catalog-filters.tsx","src/components/store/catalog-active-filters.tsx","src/components/store/catalog-pagination.tsx","src/components/store/catalog-skeleton.tsx","src/app/(store)/products/loading.tsx","src/components/store/product-card.tsx"]
---

# Catalog — `/products`

**Scope:** public catalog index and its search, category, price, sort, and pagination controls. **Mode:** Operate.

**Audience:** global, mobile-first crypto gamers arriving from the landing, header search, or a category link; they already know the wallet model and want to find a specific drop quickly.

**Job:** search or filter the vault, understand how many drops match, compare USD prices and stock/delivery at a glance, and open a product.

**Proof:** category counts for the current search and price context, transparent USD prices, instant/manual and sold-out labels, and a "Best seller" marker on the top two positions of the default Most selling view.

**Constraints:** URL state for `q`, `category`, `minPrice`, `maxPrice`, `sort`, and `page`; no horizontal page scroll at 375px; filtered/search URLs are `noindex`; mock data only; WCAG AA; no new visual world or tokens.

**Direction:** inherits `DESIGN.md` (Phantom Terminal). Search and sort are 44px hairline controls; category and price links are 32px pills with a soft violet active tint, horizontal scroll on mobile and wrap on tablet+; active filters become removable chips; the grid is 1/2/3/4 columns; the current page is the only solid violet control. No sidebar, no new colors.

**States:** default (Most selling on page 1), category-filtered, price-filtered, search, combined filters, zero results with reset, invalid query fallback, page 2, loading skeleton, and mobile horizontal filter rows.

**Unresolved:** none.

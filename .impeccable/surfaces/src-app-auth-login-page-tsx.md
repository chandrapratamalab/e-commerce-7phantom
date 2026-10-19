---
version: 1
slug: "src-app-auth-login-page-tsx"
primary_target: "src/app/(auth)/login/page.tsx"
related_targets: ["src/app/(auth)/register/page.tsx","src/app/(auth)/auth/error/page.tsx"]
---

# Auth — `/login`, `/register`, `/auth/error`

**Scope:** authentication screens only. **Mode:** Operate.

**Audience:** returning buyers who already hold a wallet/orders, and new crypto gamers creating their first account. **Job:** sign in or create an account with an email magic link or Discord, keep `?next=` so the user returns to checkout, and understand the wallet/order/code benefits. **Proof:** account benefits in the brand ledger, exact fee facts, and explicit mock labels. **Constraints:** English, dark-only, no real email or session, `noindex`, WCAG AA, no horizontal scroll at 390px, no claims beyond the PRD.

**Direction:** inherits `DESIGN.md` (Phantom Terminal). Split brand panel plus a hairline form panel; the brand panel carries a membership ledger and the geometric 7 mark. No new visual world, palette, or typeface.

**States:** idle, invalid email/name/terms, sending, sent, resend cooldown, Discord loading, demo role entry, expired link.

**Unresolved:** none.

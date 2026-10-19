---
name: "7PHANTOM"
description: "A private crypto dealing desk for games: obsidian ink, warm ivory, electric violet, and fee math you can read before you pay."
colors:
  obsidian-ink: "#08090d"
  surface-ink: "#0e1117"
  raised-ink: "#12161e"
  hairline-iron: "#232833"
  warm-ivory: "#ece9e2"
  muted-steel: "#9aa1ae"
  electric-violet: "#8b5cf6"
  violet-soft: "#c4b5fd"
  settlement-cyan: "#22d3ee"
  delivery-emerald: "#34d399"
  manual-amber: "#f5c542"
  hold-rose: "#fb7185"
typography:
  display:
    fontFamily: "Bricolage Grotesque, Geist, sans-serif"
    fontSize: "clamp(2.45rem, 5vw, 3.4rem)"
    fontWeight: 600
    lineHeight: 0.96
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Bricolage Grotesque, Geist, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 500
    lineHeight: 1rem
    letterSpacing: "0.12em"
  button:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: "normal"
  data:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.25
rounded:
  sm: "4px"
  md: "8px"
  lg: "10px"
  xl: "14px"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "40px"
  xl: "64px"
components:
  button-primary:
    backgroundColor: "{colors.electric-violet}"
    textColor: "{colors.obsidian-ink}"
    typography: "{typography.button}"
    rounded: "{rounded.lg}"
    padding: "0 20px"
    height: "44px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.warm-ivory}"
    typography: "{typography.button}"
    rounded: "{rounded.lg}"
    padding: "0 20px"
    height: "44px"
  product-card:
    backgroundColor: "{colors.surface-ink}"
    textColor: "{colors.warm-ivory}"
    rounded: "{rounded.xl}"
    padding: "20px"
  data-tag:
    backgroundColor: "{colors.surface-ink}"
    textColor: "{colors.muted-steel}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "4px 8px"
  fee-ledger:
    backgroundColor: "{colors.surface-ink}"
    textColor: "{colors.warm-ivory}"
    rounded: "{rounded.xl}"
    padding: "20px"
  input-search:
    backgroundColor: "{colors.surface-ink}"
    textColor: "{colors.warm-ivory}"
    rounded: "{rounded.lg}"
    padding: "0 12px"
    height: "36px"
---

# Design System: 7PHANTOM

## Overview

**Creative North Star: "The Phantom Terminal"**

7PHANTOM is a private crypto dealing desk for games, not a storefront template. The interface sits in a dark room lit by one violet signal and a ledger of numbers that must be legible before anyone pays. Obsidian surfaces and warm ivory type carry the calm; hairline rules and dotted leaders carry the precision.

The page is built around two pieces of evidence: the fee ledger in the hero and the drop wall below it. The ledger states the entire business model in one receipt — direct purchase, wallet top-up, wallet checkout — and the product wall proves the inventory is real. Typography shifts from an editorial display voice to tabular data at exactly the moments money appears.

Depth is declared with hairlines, not shadows. Violet is rationed: one large solid violet field per page, small violet controls, and violet type only where it must signal the cheaper path.

**Key Characteristics:**
- Obsidian ink and warm ivory, never neutral gray-on-black.
- Hairline structure, dotted leaders, and a receipt-like fee ledger.
- One large electric-violet field per page; everything else is ink, border, or small control.
- Bricolage Grotesque for display; Geist Sans for reading; Geist Mono for money and settlement data.
- Flat surfaces with state-driven borders; no glass, no glow halos, no gradient text.
- Every functional label is at least 11px; money is tabular and always paired with USD.

## Colors

The palette is a cold ink field with warm paper text and two signal colors: electric violet for value and action, settlement cyan for payment proof.

### Primary

- **Electric Signal** (`electric-violet`): primary buttons, active focus, the wallet ledger field, the `0%` in the fee ladder, and the one violet number that matters on a screen. It is the page's single loudest surface.
- **Soft Signal** (`violet-soft`): small violet text that must clear AA on dark ink — the save stamp, the "Best value" tag, and quiet links that need more legibility than the base signal.

### Secondary

- **Settlement Cyan** (`settlement-cyan`): rate locks, settlement assets, network labels, and fee data. It marks information about the payment rail, never a call to action.

### Neutral

- **Obsidian Ink** (`obsidian-ink`): the page ground.
- **Surface Ink** (`surface-ink`): cards, panels, the ledger, and product slabs.
- **Raised Ink** (`raised-ink`): hover and raised table surfaces.
- **Hairline Iron** (`hairline-iron`): every 1px border and divider.
- **Warm Ivory** (`warm-ivory`): primary text and the wordmark. Warmth separates the product from the blue-black default.
- **Muted Steel** (`muted-steel`): secondary copy, metadata, and inactive labels.
- **Obsidian text on violet** (`obsidian-ink`): text placed on the electric-violet field; never pure white.

### Status

- **Delivery Emerald** (`delivery-emerald`): instant delivery, paid, delivered.
- **Manual Amber** (`manual-amber`): manual fulfillment and low stock.
- **Hold Rose** (`hold-rose`): holds, errors, sold-out states.

### Named Rules

**The One Violet Field Rule.** A page may own exactly one large solid violet field. On the landing page it is the wallet checkout row in the fee ledger. Primary buttons and small tags do not count as fields; a second full-width violet panel does.

**The Settlement Rule.** Anything about the payment rail — rate lock, network, asset, invoice amount — speaks in settlement cyan or in tabular mono. It never borrows the primary button color.

**The Status Pair Rule.** Color never carries status alone. Every status also has a word: Instant, Manual, Sold out, Paid, Hold.

## Typography

**Display Font:** Bricolage Grotesque (with Geist fallback)
**Body Font:** Geist (with system-ui fallback)
**Label/Mono Font:** Geist Mono

**Character:** Bricolage gives the brand a sharp, slightly humanist editorial voice; Geist keeps reading copy quiet and neutral; Geist Mono makes prices, fees, and settlement strings feel measured rather than decorative.

### Hierarchy

- **Display** (600, clamp 2.45rem–3.4rem, 0.96): the hero headline and the one sentence that owns the page.
- **Headline** (600, 2.25rem, 1.05): section openers only. No eyebrow label above them.
- **Body** (400, 1rem, 1.6): reading copy, capped near 65ch; muted steel for support.
- **Label** (500, 0.6875rem, uppercase, 0.12em): functional metadata, tags, table labels. Never below 11px.
- **Data** (500, 0.875rem, tabular): prices, fees, balances, order numbers, settlement assets.

### Named Rules

**The Quiet Display Rule.** Bricolage is a heading voice, not a body voice. Display text stays solid ivory or violet; gradient text is not part of this system.

**The Mono Is Data Rule.** Geist Mono is reserved for money, fees, balances, addresses, and settlement tickers. Prose, navigation, and labels that are not measurements use Geist Sans.

**The Brief-Pinned Face Rule.** Geist Sans and Geist Mono are retained from the product's technical brief. The detector's overused-font warning is accepted rather than swapping the product's established faces.

## Layout

The storefront uses a 1200px container with 16/24/32px gutters and a 64px sticky header. Sections breathe at 64px on mobile and 96px on desktop. The hero is an asymmetric 7/5 split on desktop: copy on the left, fee ledger on the right; below 1024px it stacks with the ledger under the copy.

Product inventory uses an editorial bento on desktop: two wide cards, four square cards, then two square cards paired with two utility tiles. On tablet it becomes a two-column grid; on mobile one column. Category navigation is a hairline directory, not a grid of icon cards.

Breakpoints follow Tailwind defaults: 640, 768, 1024, 1280, 1536. The page must never scroll horizontally at 390px. The footer closes with columns and a legal line; no oversized decorative wordmark.

## Elevation & Depth

This system is flat by default. Depth comes from tonal layering (obsidian ground, surface panels, raised hover), 1px hairline borders, and the single violet field. There are no shadows at rest and no offset block shadows.

Hover states change the border to violet and shift the surface; they do not lift the element with a drop shadow. Modal sheets may use the platform's backdrop treatment, but the page itself never uses glass or blur as decoration.

**The Flat-By-Default Rule.** If a new element needs "more importance", it earns a border, a surface tone, or a scale change — never a shadow.

## Shapes

Cards use a 14px radius; buttons and inputs 10px; data tags 8px; tiny nested marks 4px. Pill shapes are reserved for status dots, never for buttons or tags. Borders are always 1px and always hairline iron at rest.

The brand mark is a **shard**: a 7 inside a square whose bottom-right corner is clipped. The cut corner is the recurring form signature; it appears on the mark and can appear on a single large panel, never on every card.

## Components

### Buttons

- **Shape:** 10px radius, 44px tall on primary calls, 36px in the header.
- **Primary:** Electric Signal field with Signal Ink text; label-weight type; no shadow.
- **Outline / Secondary:** transparent field, hairline border, warm-ivory text; hover shifts the border toward violet.
- **Focus:** 2px ring in soft violet, offset from the edge. Never remove the outline.

### Tags

- **Style:** 8px radius, hairline border, surface-ink background, 11px uppercase sans text.
- **Use:** delivery mode, stock state, settlement assets, fee labels.
- **State:** instant uses emerald text; manual uses amber; sold out uses rose; payment-rail tags use cyan.

### Cards / Containers

- **Corner Style:** 14px radius.
- **Background:** surface ink on obsidian ground.
- **Border:** 1px hairline at rest; violet at hover.
- **Padding:** 20px for product slabs and panels; 16px for compact tiles.
- **Elevation:** none; see Elevation & Depth.

### Inputs / Fields

- **Style:** surface ink, hairline border, 10px radius, 36px header height.
- **Focus:** violet border plus a soft violet ring.
- **Placeholder:** muted steel; never the same value as body text.

### Navigation

- **Style:** 13px Geist Sans links on the ink header; no uppercase costume.
- **States:** muted steel at rest, warm ivory on hover, violet focus ring.
- **Mobile:** a solid sheet with the brand mark, five destinations, wallet balance, sign in, and top up. No blur on the sheet surface.

### Signature: Fee Ledger

The hero's receipt is the system's signature component. A hairline panel holds three rows. Labels and dotted leaders sit left; tabular USD amounts and fee percentages sit right. The wallet checkout row is the only solid violet field on the page, with obsidian text and full-opacity detail. A rotated "SAVE 2%" stamp and a "You save vs direct" total close the receipt. A cyan rate-lock tag overlaps the top border.

### Signature: Fee Ladder

The fee section repeats the model at page scale: three columns, large display percentages, tabular USD prices, and a soft violet tint on the wallet column. It never becomes a second solid violet field; the tint and the `Best value` tag carry the hierarchy.

### Auth Screens

The auth routes (`/login`, `/register`, `/auth/error`) are an Operate surface inside the same world. Desktop uses a 1080px split: a brand panel on the left and a hairline form panel on the right at a 14px radius. The brand panel repeats the "Enter the vault." statement, a membership ledger (wallet, delivery, orders/codes, settlement), and the geometric 7 mark; it is hidden below 1024px, where the form becomes the whole surface.

The form panel uses 13px labels, 44px inputs, a full-width violet primary action, an outline Discord action, 12px legal copy, and a labelled demo-access section. Sent and error states place a small lucide icon inline with the heading rather than in an icon tile. The surface introduces no new colors, radii, or shadows.

### Product Detail

The product route is a two-column buy surface: a sticky 4:3 product plate with a three-cell delivery/compliance/pricing rail on the left, and the product statement plus a sticky buy panel on the right. Mobiles drop the stickiness and add a fixed bottom bar with the price and a "Choose options" anchor into the panel.

The buy panel contains the two payment modes (direct crypto and wallet), quantity, coupon validation, a receipt-like breakdown, and the three-row fee comparison. Selected modes use a soft violet tint, never a second solid violet field. Coupon success uses emerald; invalid/expired/exhausted states use the inline danger text. A mock order replaces the controls with an order receipt and an explicit "no payment is taken" note. Service products replace quantity with "1 · Service"; sold-out products disable the controls and the CTA.

### Catalog

The catalog route is an Operate surface inside the same world: a breadcrumb, the "All drops." page statement, a 44px search field paired with a native sort select, and two hairline filter rows. Category pills carry counts for the current search and price context; price presets are Under $10, $10-$25, $25-$50, and $50+. Both rows scroll horizontally on mobile and wrap from tablet up. All filter state lives in the URL (`q`, `category`, `minPrice`, `maxPrice`, `sort`, `page`); active filters repeat as removable 28px chips with a "Clear all" link.

The result count uses tabular mono; the grid is 1/2/3/4 columns. Active filter pills and the current page number may use the soft violet tint or solid violet control, never a second large violet field. The default "Most selling" sort marks the top two unfiltered positions with a small flame icon and the words "Best seller". Empty results keep the filters in place and offer a single reset action. The loading state is a grid skeleton, not a spinner.

## Do's and Don'ts

### Do:

- **Do** show the fee breakdown before any payment action; direct 5%, top-up 3%, wallet 0%.
- **Do** use tabular Geist Mono for every price, fee, balance, and settlement amount.
- **Do** keep functional text at 11px or larger, including tags and footer links.
- **Do** let one violet field own the page; use tint, border, or type for everything else.
- **Do** label every status with a word as well as a color.
- **Do** keep the two-line hero headline and the 7/5 first viewport on desktop.
- **Do** use the shard mark and the clipped corner as the only recurring geometric signature.
- **Do** label mock controls and values as demo: "Demo access", "Mock only", demo wallet balance.
- **Do** keep the fee comparison visible before authentication so guests can read the price model.

### Don't:

- **Don't** use gradient text; emphasis comes from scale, weight, and solid signal color.
- **Don't** stack a second large solid violet panel on the same page.
- **Don't** add eyebrow or kicker labels above section headings.
- **Don't** use shadows, glow halos, glass, or decorative backdrop blur.
- **Don't** use background grid wallpaper or repeating stripe textures.
- **Don't** set functional labels below 11px or use mono for prose.
- **Don't** use pill-shaped buttons or rounded-rectangle button stacks.
- **Don't** imply live payments or real customers; mock data stays labeled as mock in the product record.

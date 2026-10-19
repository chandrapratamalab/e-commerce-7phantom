# PRD-Project: 7PHANTOM — Frontend Digital Gaming Marketplace

## Requirements Document (Frontend)

> **Scope dokumen:** seluruh pekerjaan **frontend** — halaman, komponen, state, interaksi, desain, dan data dummy. Tidak ada implementasi backend, SQL, atau integrasi NOWPayments nyata di fase ini.
>
> **Referensi valid:** [`PRD-MASTER.md`](./PRD-MASTER.md) untuk aturan bisnis, status, fee, pembayaran, fulfillment, dan keamanan. Jika terjadi konflik, aturan bisnis di PRD-MASTER menang; dokumen ini mengatur cara frontend menampilkannya.
>
> **Brand:** "7PHANTOM" adalah nama kerja (placeholder) dan harus mudah diganti lewat satu konstanta brand.

---

### 1. Overview

- **Product Summary (Frontend):** Storefront global berbahasa **English** untuk produk digital gaming dan jasa, dengan alur beli langsung crypto vs wallet yang harus terasa transparan, cepat, dan tepercaya. Frontend dibangun di atas scaffold Next.js 16 App Router (`src/`), Tailwind v4, shadcn/ui, dan **mock data layer** yang interaktif penuh sehingga seluruh alur dapat didemokan tanpa backend.
- **Design Direction — "Dark Gaming Premium":**
  - Dark-only (tanpa theme toggle), permukaan obsidian, border tipis, aksen **electric violet** untuk aksi utama dan **cyan** untuk informasi pembayaran.
  - Kesan premium dan tenang, bukan "neon ramai": gradient hanya di hero/CTA utama, glow sangat halus, tanpa parallax.
  - Angka uang selalu tabular (`font-variant-numeric: tabular-nums`), status selalu punya label teks + warna (tidak hanya warna).
  - Admin memakai palet yang sama tetapi lebih padat: tabel sticky header, aksi inline, tanpa gradient marketing.
- **Target Audience &amp; Context:**
  - **Retail gamer global (16–35):** mayoritas mobile, memegang USDT/USDC/BTC/ETH, sangat sensitif pada total biaya dan kejelasan status pembayaran.
  - **Admin/owner (desktop-first):** mengelola produk, stok, order, kupon, fee, dan review AML dalam satu dashboard.
  - **Device targets:** mobile 375px, tablet 768px, desktop 1280–1536px. Admin dioptimalkan untuk ≥1024px; tetap usable di mobile via drawer dan tabel scroll.
- **Goals &amp; Success Metrics (Frontend):**
  - Lighthouse mobile pada `/`, `/products`, `/products/[slug]`: Performance **≥90**, Accessibility **≥95**, Best Practices **≥95**, SEO **≥95**.
  - LCP **&lt;2.5s**, CLS **&lt;0.1**, INP **&lt;200ms** di mid-tier mobile.
  - Dari halaman produk ke halaman bayar **≤3 klik** (login tidak dihitung).
  - 100% nilai enum order/payment dapat didemokan dan dibedakan secara visual.
  - Tidak ada horizontal scroll di 375px (kecuali tabel admin yang memang scrollable).
  - Bundle JS awal storefront **&lt;180KB gzip**; kode admin tidak ikut ke storefront.
- **Assumptions (frontend):**
  - Copy UI **English**; komentar kode dan dokumen boleh Bahasa Indonesia.
  - Harga hanya **USD**, tanpa baris pajak.
  - Kupon hanya berlaku untuk order **purchase**, tidak untuk top-up wallet.
  - Fee default **3% top-up / 5% direct / 0% wallet**, semuanya berasal dari satu modul kalkulasi; angka di dokumen ini adalah default.
  - Dark theme diaktifkan dengan class `.dark` pada `<html>` dan token `.dark` di `globals.css` di-override.

---

### 2. Requirements

#### Functional Requirements

**FR-FE-01 — Design System &amp; App Shell**

- Design token dark, tipografi, radius, dan spacing diterapkan konsisten lewat `globals.css` + utility Tailwind.
- Storefront memiliki header sticky (logo, navigasi, search, saldo wallet, user menu) dan footer.
- Admin memiliki sidebar 260px, topbar, dan drawer navigasi di &lt;1024px.
- Semua komponen interaktif memakai primitive shadcn/ui dan ikon `lucide-react`.

**FR-FE-02 — Autentikasi (UI)**

- Halaman login menampilkan email magic link dan tombol **Continue with Discord**.
- State: idle, submitting, "check your email", error, rate-limited.
- Parameter `?next=` dipertahankan setelah login agar user kembali ke checkout.
- Mode mock menyediakan **role switcher** (Customer/Admin) yang hanya tampil saat mock aktif.

**FR-FE-03 — Storefront**

- Landing conversion-focused: hero, trust strip, kategori, featured products, penjelasan fee wallet, how it works, FAQ preview.
- Katalog dengan pencarian, kategori, sorting, filter chips, pagination; filter disimpan di URL (`searchParams`).
- Halaman produk menampilkan media, harga USD, stok, metode delivery, deskripsi, dan panel perbandingan fee yang selalu terlihat.
- Produk nonaktif → `notFound()`; produk stok 0 → CTA disabled dengan label jelas.

**FR-FE-04 — Checkout &amp; Pembayaran (UI)**

- Pembelian langsung: pilih qty → (opsional) kupon → pilih metode → ringkasan biaya → buat order mock → redirect `/pay/[orderId]`.
- Tiga jalur biaya ditampilkan eksplisit: direct **+5%**, top-up **+3%**, wallet checkout **0%**.
- Halaman `/pay/[orderId]` menampilkan QR, alamat, jumlah crypto persis, countdown, status stepper, dan polling status setiap 5 detik.
- Semua state terminal ditangani: paid, expired, partially paid, on hold, failed.

**FR-FE-05 — Wallet (UI)**

- `/wallet`: kartu saldo, penjelasan fee, ledger dengan filter tipe dan saldo setelah transaksi.
- `/wallet/topup`: preset nominal + input custom, validasi min/max, preview fee &amp; total sebelum lanjut, lalu redirect ke halaman bayar.
- Banner "top-up pending" muncul jika ada invoice top-up yang belum selesai.

**FR-FE-06 — Orders (UI)**

- `/orders`: tab All/Pending/Completed/Expired, tabel di desktop dan kartu di mobile.
- `/orders/[id]`: timeline status, rincian fee, detail pembayaran crypto, kode yang di-reveal per unit, catatan delivery manual.
- Kode hanya dapat direveal oleh pemilik order di UI (mock memeriksa `userId`); state `on_hold` tidak menampilkan kode.

**FR-FE-07 — Admin**

- Dashboard: 4 stat cards, alert cards (AML, low stock, pembayaran gagal), recent orders, top products.
- Produk: list + filter, form create/edit (validasi Zod), toggle aktif/nonaktif, pengaturan delivery.
- Stok: upload batch CSV/txt dengan preview validasi **all-or-nothing**, riwayat batch, daftar item ter-mask + dialog reveal.
- Order: daftar + filter, detail, fulfillment manual (catatan + lampiran mock), review AML, kredit wallet, reverify.
- Kupon: tabel + dialog create/edit dengan validasi limit &amp; periode.
- Settings: fee 3%/5%, expiry, min/max top-up, AML toggle, live example, dirty-state save bar.
- Payments (P1): tabel payment + drawer event log + reverify.
- Audit logs (P1): tabel aksi admin + drawer diff.

**FR-FE-08 — Feedback &amp; States**

- Setiap route punya `loading.tsx`/skeleton, empty state, error state, dan `not-found` yang sesuai.
- Aksi async memberi feedback: tombol loading, toast sukses/gagal, optimistic update hanya untuk toggle non-kritis.
- Dialog destruktif memakai `AlertDialog` dan tidak menutup saat proses berjalan.

**FR-FE-09 — Mock Data Layer**

- Semua page mengambil data dari `src/lib/data` (adapter), bukan langsung dari fixtures.
- Mode mock diaktifkan `USE_MOCKS=true`; adapter mock menyimpan state in-memory + seed deterministik.
- Mutasi mock (buat order, top-up, fulfill, ubah fee, dsb.) berjalan lewat server actions sehingga UI terasa nyata.
- Adapter Supabase disiapkan sebagai folder kosong dan diisi saat backend siap; kontrak fungsi tidak berubah.

**FR-FE-10 — Navigation &amp; Route Protection**

- Store route group `(store)` memakai header/footer; `(auth)` memakai layout minimal; `admin` memakai sidebar.
- Guard admin adalah **UX-only** di fase mock (cek role); otorisasi sebenarnya tetap server-side saat backend aktif.
- Next 16 memakai `src/proxy.ts` (bukan `middleware.ts`) untuk refresh sesi/guard nanti.

#### Non-Functional Requirements


| Area          | Target                                                                                              |
| ------------- | --------------------------------------------------------------------------------------------------- |
| Performance   | LCP &lt;2.5s, CLS &lt;0.1, INP &lt;200ms; JS awal storefront &lt;180KB gzip                         |
| Rendering     | Server Components default; client hanya untuk interaksi; `'use cache'` untuk data publik            |
| Responsive    | 375 / 768 / 1024 / 1280 / 1536; tanpa horizontal scroll di storefront                               |
| Accessibility | WCAG 2.1 AA: kontras, focus visible, label form, `aria-live` untuk status/countdown, keyboard penuh |
| Motion        | 150–200ms ease-out; hormati `prefers-reduced-motion`                                                |
| Security      | Tidak ada secret di client; jangan import `lib/supabase/admin.ts`; input divalidasi Zod             |
| SEO           | Metadata per halaman, OG image, JSON-LD Product, `noindex` untuk admin/orders/pay                   |
| Compatibility | Chrome/Edge/Firefox/Safari evergreen; iOS Safari 16+                                                |
| Code quality  | TypeScript strict; `npm run build` dan `npm run lint` wajib lolos                                   |


#### Out of Scope (Phase 1)

- Logika backend, RLS, RPC, webhook, invoice NOWPayments nyata.
- Integrasi Supabase Auth/Discord nyata (hanya UI + mock).
- Email notification, realtime/websocket, push notification, PWA, native app.
- Cart multi-item, multi-currency, multi-language, checkout sebagai guest.
- Rating/ulasan produk, afiliasi, marketplace multi-seller.
- Chart library dan reporting lanjutan di admin (cukup stat card + progress bar).
- Test suite otomatis (disarankan Playwright + axe setelah implementasi).

#### Definition of Done (Frontend)

- Semua route di section 5.1 dapat dibuka dan berfungsi dengan mock.
- Semua status order/payment/delivery dapat dipicu dan tampil berbeda.
- Responsive 375/768/1280 tanpa layout rusak; admin usable di 1024+.
- Keyboard-only dapat menyelesaikan: login → beli → bayar (mock) → reveal kode.
- `npm run build` + `npm run lint` lolos; tidak ada error/warning di console browser.
- Tidak ada string rahasia dan tidak ada import admin client di bundle storefront.

---

### 3. Core Features


| #   | Feature                              | Priority |
| --- | ------------------------------------ | -------- |
| F1  | App shell &amp; design system        | P0       |
| F2  | Auth screens (Email + Discord)       | P0       |
| F3  | Landing page                         | P0       |
| F4  | Catalog, search &amp; filter         | P0       |
| F5  | Product detail &amp; buy panel       | P0       |
| F6  | Crypto payment page                  | P0       |
| F7  | Wallet &amp; top-up                  | P0       |
| F8  | Orders history &amp; detail          | P0       |
| F9  | Admin shell &amp; dashboard          | P0       |
| F10 | Admin products &amp; stock           | P0       |
| F11 | Admin orders, fulfillment &amp; AML  | P0       |
| F12 | Admin coupons &amp; settings         | P0       |
| F13 | Admin payments &amp; audit logs      | P1       |
| F14 | Global states, responsive &amp; a11y | P0       |
| F15 | SEO &amp; metadata                   | P1       |
| F16 | Account page                         | P1       |


---

**F1 — App Shell &amp; Design System** · P0

- **User Story:** As a buyer, I want a consistent, premium dark interface, so that the store feels trustworthy and easy to scan.
- **Acceptance Criteria:**
  - Token dark diterapkan global; tidak ada theme toggle.
  - Header sticky dengan logo, nav, search, wallet chip, user menu; footer lengkap.
  - Admin sidebar + topbar; &lt;1024px menjadi sheet.
  - Fokus keyboard terlihat di semua elemen interaktif.
- **Edge Cases:** Nama produk panjang → truncate 2 baris; saldo besar → tetap satu baris dengan tabular nums; font gagal dimuat → fallback system-ui.

**F2 — Auth Screens** · P0

- **User Story:** As a visitor, I want to sign in quickly with email or Discord, so that I can buy and see my orders.
- **Acceptance Criteria:**
  - Form email memvalidasi format; tombol submit menampilkan loading.
  - Setelah submit sukses: state "Check your email" + tombol resend (cooldown 30s).
  - Tombol Discord memicu mock OAuth; role switcher tersedia di mode mock.
  - `?next=` dipertahankan dan dipakai setelah login.
- **Edge Cases:** OAuth dibatalkan → pesan netral; email rate-limited → pesan retry; link kedaluwarsa → halaman `/auth/error`; user sudah login membuka `/login` → redirect ke `next` atau `/`.

**F3 — Landing Page** · P0

- **User Story:** As a new visitor, I want to understand the value and fees immediately, so that I choose the wallet path.
- **Acceptance Criteria:**
  - Hero: headline, subcopy, CTA "Browse the store" + "Top up wallet", mini fee comparison ($100 contoh).
  - Trust strip 4 item: instant delivery, AML-screened, crypto-only, wallet fee saver.
  - Kategori (6), featured products (8), band "Why wallet" (3% vs 5%), how it works (3 langkah), FAQ preview (4), footer.
  - Data di-cache (`'use cache'`) dan halaman tetap stabil tanpa layout shift.
- **Edge Cases:** Featured kosong → tampilkan katalog terbaru; media gagal → placeholder gradient; harga sangat panjang → tidak merusak grid.

**F4 — Catalog, Search &amp; Filter** · P0

- **User Story:** As a gamer, I want to find a product by category or search, so that I can buy without browsing everything.
- **Acceptance Criteria:**
  - Filter state di URL: `q`, `category`, `minPrice`, `maxPrice`, `sort`, `page`; reload/back tetap konsisten.
  - Search debounce 300ms; chip filter aktif dapat dihapus satu per satu.
  - Category dan price range pills; "All drops" / "Any price" mereset facet masing-masing; baris filter horizontal scroll di mobile.
  - Grid 1/2/3/4 kolom; skeleton saat loading; empty state dengan CTA reset.
  - Sort: Most selling (default), Price low→high, Price high→low, Newest.
- **Edge Cases:** Parameter tidak valid → fallback ke default tanpa crash; hasil 0 → empty state; kategori kosong → pesan khusus; query sangat panjang → truncate input.

**F5 — Product Detail &amp; Buy Panel** · P0

- **User Story:** As a buyer, I want to see exactly what I pay with each method, so that I can choose the cheapest option confidently.
- **Acceptance Criteria:**
  - Layout 2 kolom (galeri + info), sticky buy panel di desktop, buy bar sticky di mobile.
  - Badge stok dan delivery (Instant / Manual) tampil; service menampilkan "Made to order".
  - Panel fee menampilkan tiga baris: Direct (+5%), Top-up (+3%), Wallet (0%) + "Save 2%".
  - Buy panel: qty stepper, coupon input, metode (Direct crypto / Wallet), breakdown subtotal–diskon–fee–total, CTA adaptif.
  - CTA states: guest → "Sign in to continue"; saldo kurang → "Top up to pay with wallet"; stok 0 → "Out of stock"; service → "Order service".
- **Edge Cases:** Produk nonaktif → 404; qty melebihi stok → clamp + pesan; kupon invalid/expired → error inline tanpa menghapus input; saldo berubah saat checkout → total dihitung ulang; harga 0 → CTA tetap memakai validasi server.

**F6 — Crypto Payment Page** · P0

- **User Story:** As a buyer, I want clear payment instructions and live status, so that I do not send funds twice or to the wrong place.
- **Acceptance Criteria:**
  - Ringkasan order + total USD di samping kartu pembayaran.
  - Kartu pembayaran: status stepper, jumlah crypto persis, network, alamat + copy, QR, countdown mm:ss, warning "Send exactly …".
  - Polling status setiap 5 detik; berhenti di state terminal; tombol "I've paid / Refresh status".
  - State: waiting, confirming, paid, expired, partially paid, on hold, failed.
  - Demo controls (mock-only): set Waiting/Confirming/Paid/Expired/Underpaid.
- **Edge Cases:** Refresh halaman → state mock tetap dari store; countdown habis → panel expired + opsi buat invoice baru; underpaid → pesan kredit wallet; on hold → pesan review; polling gagal → tombol retry, bukan crash.

**F7 — Wallet &amp; Top-up** · P0

- **User Story:** As a returning buyer, I want to top up with a clear 3% fee and reuse the balance, so that I save on future orders.
- **Acceptance Criteria:**
  - Kartu saldo besar + CTA top-up; penjelasan fee 3% vs 5% vs 0%.
  - Preset $10/$25/$50/$100/$250 + custom; fee dan total dihitung live; validasi min/max.
  - Lanjut membuat order top-up mock → redirect `/pay/[orderId]`.
  - Ledger menampilkan tipe, nominal, fee, saldo setelah transaksi; filter type + pagination.
- **Edge Cases:** Input kosong/0/negatif → validasi; desimal &gt;2 → dibatasi; pending top-up → banner + CTA lihat invoice; ledger kosong → empty state.

**F8 — Orders History &amp; Detail** · P0

- **User Story:** As a buyer, I want to review past orders and retrieve my codes anytime, so that I can trust the store.
- **Acceptance Criteria:**
  - List: tab status, total, metode, tanggal, produk; desktop tabel, mobile kartu.
  - Detail: timeline, breakdown fee, info pembayaran (invoice, alamat, amount, txid), kode per unit dengan tombol reveal + copy.
  - Expired: label + info kredit wallet jika ada; on hold: label "Under review", kode tersembunyi.
  - Manual delivery: catatan admin tampil setelah fulfilled.
- **Edge Cases:** Order milik user lain → 404/403 state; kode panjang → wrap + copy; banyak kode → list scroll; order tanpa payment (wallet) → section payment diganti info saldo.

**F9 — Admin Shell &amp; Dashboard** · P0

- **User Story:** As an admin, I want a quick operational overview, so that I know what needs action now.
- **Acceptance Criteria:**
  - Stat cards: revenue 30d, orders 30d, wallet GMV share, pending fulfillment.
  - Alert cards: AML holds, low stock, payment issues; masing-masing link ke filter terkait.
  - Recent orders table + top products list; quick links ke produk/stok/settings.
  - Role customer membuka `/admin` → panel 403 dengan CTA switch role (mock).
- **Edge Cases:** Data kosong → kartu menampilkan 0 + empty state; angka besar → format compact; waktu lama → relative time.

**F10 — Admin Products &amp; Stock** · P0

- **User Story:** As an admin, I want to manage catalog and bulk stock, so that the store stays accurate without spreadsheets.
- **Acceptance Criteria:**
  - Tabel produk: search, filter kategori/status/delivery, toggle aktif, menu row (Edit, Manage stock, Copy slug).
  - Form: nama, slug (auto, editable), kategori, tipe, harga USD, deskripsi, media (mock), delivery, show stock, aktif; validasi Zod.
  - Stock page: 3 stat cards, dropzone CSV/txt, preview (valid/duplikat/kosong/invalid), import all-or-nothing, batch history, item table ter-mask + reveal dengan konfirmasi.
  - Perubahan tersimpan memberi toast + audit log mock.
- **Edge Cases:** File &gt;1MB / ekstensi salah → ditolak; duplikat dalam produk → seluruh import gagal; kode terkirim tidak bisa di-reveal massal; produk nonaktif tetap bisa dikelola stoknya; harga diubah saat order pending → order lama tidak berubah (mock snapshot).

**F11 — Admin Orders, Fulfillment &amp; AML** · P0

- **User Story:** As an admin, I want to process orders and review risky payments, so that delivery is fast and compliant.
- **Acceptance Criteria:**
  - Tabs status + counts; filter purpose (Purchase/Top-up); search nomor order/email.
  - Detail: ringkasan, buyer, payment + AML, event timeline, fulfillment panel.
  - Aksi sesuai status: Mark delivered (catatan + lampiran mock), Approve/Reject hold, Credit wallet, Reverify, Cancel.
  - Transisi tidak valid tidak ditampilkan; aksi destruktif memakai confirm dialog.
- **Edge Cases:** Double click → tombol disabled; order expired tidak bisa fulfill; reject hold → opsi kredit wallet; catatan kosong → validasi; lampiran &gt;5MB → error.

**F12 — Admin Coupons &amp; Settings** · P0

- **User Story:** As the owner, I want to configure fees and promos, so that pricing strategy changes without deploy.
- **Acceptance Criteria:**
  - Coupon table + dialog create/edit: code uppercase unik, percent/fixed, min subtotal, limit, periode, aktif.
  - Settings: fee top-up 3%, fee direct 5%, expiry 20 menit, min/max top-up, AML hold; validasi 0–25% dan 5–120 menit.
  - Live example: $100 → direct$105 / top-up $103 / wallet$100.
  - Save bar muncul saat dirty; reset mengembalikan nilai awal; perubahan hanya untuk order baru (copy menjelaskan).
- **Edge Cases:** Fee 0 → tetap valid dan preview berubah; min &gt; max → error; kupon exhausted → badge "Exhausted"; kode duplikat → error; unsaved changes saat navigasi → confirm.

**F13 — Admin Payments &amp; Audit Logs** · P1

- **User Story:** As an admin, I want to inspect payment events and admin actions, so that I can audit and replay safely.
- **Acceptance Criteria:**
  - Payments table: invoice, order, amount, currency, status, AML, age; filter status.
  - Drawer: event list + payload JSON ter-format + tombol Reverify (mock toast).
  - Audit table: actor, action, entity, time; drawer diff before/after.
- **Edge Cases:** Payload besar → area scroll; tidak ada event → empty state; reverify ganda → disabled saat proses.

**F14 — Global States, Responsive &amp; A11y** · P0

- **User Story:** As any user, I want clear feedback and accessible controls on any device, so that I never get stuck.
- **Acceptance Criteria:**
  - `loading.tsx`, skeleton, empty state, error state, 404, 403 tersedia dan konsisten.
  - Toast (sonner) untuk sukses/gagal; dialog focus trap; Escape menutup.
  - Semua form punya label, error `aria-describedby`; countdown/status memakai `aria-live="polite"`.
  - `prefers-reduced-motion` mematikan animasi non-esensial.
- **Edge Cases:** Slow network → skeleton tidak melompat; gambar gagal → fallback; zoom 200% → layout tetap terbaca; keyboard-only → tidak ada focus trap liar.

**F15 — SEO &amp; Metadata** · P1

- **User Story:** As the store, I want search engines to index products correctly, so that organic traffic grows.
- **Acceptance Criteria:**
  - Metadata dinamis per halaman; OG image; canonical.
  - JSON-LD `Product` + `Offer` di detail produk.
  - `robots.ts` men-disallow `/admin`, `/orders`, `/pay`; `sitemap.ts` memuat produk aktif.
- **Edge Cases:** Produk nonaktif tidak masuk sitemap; deskripsi kosong → fallback meta.

**F16 — Account Page** · P1

- **User Story:** As a buyer, I want to manage my profile and linked accounts, so that my identity is clear.
- **Acceptance Criteria:**
  - Menampilkan avatar, nama, email, status Discord terhubung, role.
  - Tombol connect/disconnect Discord (mock), sign out.
  - Edit display name dengan validasi 2–40 karakter.
- **Edge Cases:** Discord belum terhubung → CTA connect; avatar kosong → inisial; gagal simpan → toast error.

---

### 4. User Flow

#### 4.1 Buyer — Direct Crypto Purchase

1. Landing → katalog → detail produk.
2. Pilih qty (dan kupon opsional) → pilih **Pay directly (+5%)**.
3. Belum login → `/login?next=...` → email/Discord → kembali ke produk.
4. Ringkasan biaya → **Create order** (mock) → redirect `/pay/[orderId]`.
5. Kirim crypto sesuai alamat/QR → status waiting → confirming → paid.
6. Fulfillment auto → kode muncul di `/orders/[id]`; manual → status "Preparing delivery" sampai admin mengirim.
7. User melihat kode / catatan dan riwayat tersimpan.

#### 4.2 Buyer — Wallet Path (insentif utama)

1. Detail produk → panel fee menunjukkan wallet lebih murah.
2. Saldo cukup → **Pay with wallet (0%)** → order langsung diproses.
3. Saldo kurang → **Top up wallet (+3%)** → preset/custom → bayar → saldo masuk.
4. Kembali ke produk → bayar dengan saldo → fulfillment berjalan.

#### 4.3 Admin — Catalog → Stock → Fulfillment

1. `/admin/products` → create/edit produk (harga, delivery, aktif).
2. `/admin/products/[id]/stock` → upload batch CSV → validasi → import.
3. `/admin/orders` → filter `fulfilling` / `on_hold`.
4. Detail order → review AML atau kirim manual → mark delivered.
5. Semua aksi tercatat di audit log mock.

#### 4.4 Visual Flowchart — Buyer

```mermaid
flowchart TD
    A["Landing /"] --> B["Catalog /products"]
    B --> C["Product detail /products/[slug]"]
    C --> D{"Authenticated?"}
    D -->|"No"| E["Login /login?next=..."]
    E --> D
    D -->|"Yes"| F{"Payment choice"}
    F -->|"Direct crypto - 5%"| G["Create order (mock)"]
    F -->|"Wallet balance - 0%"| H{"Balance enough?"}
    H -->|"Yes"| I["Order paid - fulfillment"]
    H -->|"No"| J["Top up /wallet/topup - 3%"]
    J --> K["Payment page /pay/[orderId]"]
    G --> K
    K --> L["Waiting -> Confirming -> Paid"]
    L -->|"Top-up order"| M["Wallet credited"]
    M --> C
    L -->|"Purchase order"| I
    I --> N["Delivered at /orders/[id]"]
    N --> O["Reveal code or manual note"]
```

#### 4.5 Visual Flowchart — Admin

```mermaid
flowchart TD
    A["Dashboard /admin"] --> B["Products /admin/products"]
    B --> C["Create or edit product"]
    B --> D["Stock /admin/products/[id]/stock"]
    D --> E["Upload CSV batch - all or nothing"]
    A --> F["Orders /admin/orders"]
    F --> G["Order detail /admin/orders/[id]"]
    G --> H{"Order status"}
    H -->|"on_hold"| I["AML review - approve or reject"]
    H -->|"fulfilling"| J["Manual fulfillment + note"]
    H -->|"pending_payment"| K["Reverify payment"]
    I --> L["Credit wallet if rejected"]
    J --> M["Mark delivered"]
    A --> N["Coupons /admin/coupons"]
    A --> O["Settings /admin/settings - fees"]
```

---

### 5. Architecture

#### 5.1 Route Map (27 layar)


| #   | Route                        | Layout    | Akses  | Rendering                      | Data (mock)                      | Komponen utama                                                         |
| --- | ---------------------------- | --------- | ------ | ------------------------------ | -------------------------------- | ---------------------------------------------------------------------- |
| 1   | `/`                          | `(store)` | Public | RSC + `'use cache'`            | Featured, categories, fee config | Hero, FeeComparison, CategoryGrid, FeaturedProducts, TrustStrip        |
| 2   | `/products`                  | `(store)` | Public | RSC + searchParams             | Products (filter/sort/page/price) | SearchInput, CategoryPills, PricePills, SortSelect, ProductGrid, Pagination |
| 3   | `/products/[slug]`           | `(store)` | Public | RSC cached + Suspense (wallet) | Product, stock, fees             | ProductGallery, BuyPanel, FeeComparisonPanel, RelatedProducts          |
| 4   | `/login`                     | `(auth)`  | Public | RSC + client form              | Mock session                     | LoginCard, OAuthButton, RoleSwitcher                                   |
| 5   | `/auth/error`                | `(auth)`  | Public | Static                         | —                                | AuthErrorCard                                                          |
| 6   | `/wallet`                    | `(store)` | Auth   | Dynamic + Suspense             | Wallet, ledger, pending topup    | WalletBalanceCard, LedgerTable, TopupBanner                            |
| 7   | `/wallet/topup`              | `(store)` | Auth   | RSC + client form              | Fee config, wallet               | TopupAmountPicker, TopupSummary, FeeExplainer                          |
| 8   | `/pay/[orderId]`             | `(store)` | Auth   | Dynamic + client polling       | Order, payment, expiresAt        | PaySummary, QrCode, CopyField, Countdown, StatusStepper, PaymentPoller |
| 9   | `/orders`                    | `(store)` | Auth   | Dynamic                        | Orders + counts                  | OrderStatusTabs, OrdersTable, OrdersMobileList                         |
| 10  | `/orders/[id]`               | `(store)` | Auth   | Dynamic                        | Order, payment, codes            | OrderTimeline, FeeBreakdown, RevealCodeCard                            |
| 11  | `/account`                   | `(store)` | Auth   | Dynamic                        | Profile, wallet                  | ProfileCard, DiscordLinkCard (P1)                                      |
| 12  | `/faq`                       | `(store)` | Public | Static                         | FAQ copy                         | Accordion sections (P1)                                                |
| 13  | `/terms`                     | `(store)` | Public | Static                         | Legal copy                       | Prose layout (P2)                                                      |
| 14  | `/privacy`                   | `(store)` | Public | Static                         | Legal copy                       | Prose layout (P2)                                                      |
| 15  | `/admin`                     | `admin`   | Admin  | Dynamic                        | Stats, alerts, recent orders     | StatCard, AlertCard, RecentOrders, TopProducts                         |
| 16  | `/admin/products`            | `admin`   | Admin  | Dynamic                        | Products                         | ProductTable, ProductFilters, StatusToggle                             |
| 17  | `/admin/products/new`        | `admin`   | Admin  | RSC + client form              | Categories                       | ProductForm, MediaUploaderMock, StickySaveBar                          |
| 18  | `/admin/products/[id]`       | `admin`   | Admin  | RSC + client form              | Product, stock summary           | ProductForm, DangerZone, StockSummary                                  |
| 19  | `/admin/products/[id]/stock` | `admin`   | Admin  | RSC + client upload            | Batches, items, stats            | StockStats, StockBatchUpload, StockItemsTable, RevealSecretDialog      |
| 20  | `/admin/orders`              | `admin`   | Admin  | Dynamic                        | Orders, counts                   | AdminOrderTable, StatusTabs, OrderFilters                              |
| 21  | `/admin/orders/[id]`         | `admin`   | Admin  | Dynamic                        | Order, payment, events           | FulfillmentDialog, AmlReviewPanel, CreditWalletDialog, EventTimeline   |
| 22  | `/admin/coupons`             | `admin`   | Admin  | Dynamic                        | Coupons                          | CouponTable, CouponFormDialog                                          |
| 23  | `/admin/settings`            | `admin`   | Admin  | RSC + client form              | Fee config                       | FeeSettingsForm, SettingsSection, SaveBar                              |
| 24  | `/admin/payments`            | `admin`   | Admin  | Dynamic                        | Payments, events                 | PaymentTable, PaymentEventDrawer (P1)                                  |
| 25  | `/admin/audit-logs`          | `admin`   | Admin  | Dynamic                        | Audit logs                       | AuditLogTable, DiffDrawer (P1)                                         |
| 26  | `not-found.tsx`              | semua     | —      | Static                         | —                                | NotFoundState                                                          |
| 27  | `error.tsx`                  | semua     | —      | Client                         | —                                | ErrorState                                                             |


Route group `(store)` memakai `SiteHeader` + `SiteFooter`; `(auth)` memakai logo + back link; `admin` memakai `AdminSidebar` + `AdminTopbar`.

#### 5.2 Folder Structure

```
src/
├── app/
│   ├── (store)/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── products/page.tsx
│   │   ├── products/[slug]/page.tsx
│   │   ├── wallet/page.tsx
│   │   ├── wallet/topup/page.tsx
│   │   ├── pay/[orderId]/page.tsx
│   │   ├── orders/page.tsx
│   │   ├── orders/[id]/page.tsx
│   │   ├── account/page.tsx
│   │   ├── faq/page.tsx
│   │   ├── terms/page.tsx
│   │   ├── privacy/page.tsx
│   │   ├── loading.tsx
│   │   ├── error.tsx
│   │   └── not-found.tsx
│   ├── (auth)/
│   │   ├── layout.tsx
│   │   ├── login/page.tsx
│   │   └── auth/error/page.tsx
│   ├── admin/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── products/page.tsx
│   │   ├── products/new/page.tsx
│   │   ├── products/[id]/page.tsx
│   │   ├── products/[id]/stock/page.tsx
│   │   ├── orders/page.tsx
│   │   ├── orders/[id]/page.tsx
│   │   ├── coupons/page.tsx
│   │   ├── settings/page.tsx
│   │   ├── payments/page.tsx
│   │   ├── audit-logs/page.tsx
│   │   ├── loading.tsx
│   │   └── error.tsx
│   ├── layout.tsx
│   ├── globals.css
│   ├── sitemap.ts
│   └── robots.ts
├── components/
│   ├── ui/                # shadcn primitives
│   ├── layout/            # header, footer, sidebar, topbar, page header
│   ├── store/             # landing, catalog, product, buy panel
│   ├── payment/           # QR, countdown, address, stepper, top-up
│   ├── orders/            # status, timeline, tables, reveal code
│   ├── wallet/            # balance, ledger, transaction badge
│   └── admin/             # tables, forms, dialogs, stock, AML
├── lib/
│   ├── data/              # adapter contract + mock implementation
│   │   ├── index.ts       # getProducts, getProduct, getOrders, ...
│   │   ├── mock/
│   │   │   ├── fixtures.ts
│   │   │   └── db.ts      # in-memory store + mutations
│   │   └── supabase/      # future adapter (empty now)
│   ├── fees.ts            # pure fee calculation
│   ├── format.ts          # USD, date, relative time, truncate
│   ├── validation/        # Zod schemas (forms)
│   ├── constants.ts       # nav, status maps, brand
│   └── supabase/          # existing clients (not used in mock mode)
├── actions/               # server actions (mock mutations)
└── proxy.ts               # Next 16 session/guard (future; not middleware.ts)
```

#### 5.3 Architecture Diagram

```mermaid
flowchart TD
    B["Buyer browser / mobile"] --> APP["Next.js 16 App Router (src/app)"]
    A["Admin browser"] --> APP
    APP --> ST["(store) layout - header/footer"]
    APP --> AU["(auth) layout - login"]
    APP --> AD["admin layout - sidebar/topbar"]
    ST --> SC["Server Components - pages"]
    AD --> SC
    SC --> DL["lib/data adapter"]
    DL --> MK["Mock DB - in-memory seed"]
    DL -.-> SB["Supabase adapter (future)"]
    SC --> FEE["lib/fees - pure functions"]
    SC --> UI["components - RSC + client islands"]
    UI --> PRIM["components/ui - shadcn / Base UI"]
    UI --> ACT["Server Actions - mock mutations"]
    ACT --> MK
    UI --> TOAST["sonner toasts"]
    UI --> URL["URL searchParams - filters"]
```

#### 5.4 Rendering &amp; Data Rules

- Server Components adalah default; `"use client"` hanya untuk: menu mobile, filter/search, buy panel, countdown, polling, reveal code, form admin, upload stok, dialog.
- Data publik (`/`, `/products`, `/products/[slug]`) memakai `'use cache'` + `cacheTag("products")`; mutasi admin mock memicu `revalidateTag("products")`.
- Data personal (wallet, orders, pay) bergantung cookie/sesi → bungkus `<Suspense>` agar static shell tetap ter-prerender (sesuai `cacheComponents` di `next.config.ts`).
- Filter katalog memakai `searchParams` (bukan state global), sehingga shareable dan back/forward bekerja.
- Fee dihitung oleh `lib/fees.ts` di server; preview client memanggil fungsi murni yang sama (integer cents, round half-up).
- Format uang: `Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })`; tanggal: `Intl.DateTimeFormat` dengan timezone lokal.
- Tidak ada state global (Redux/Zustand); state UI lokal + URL. Toast untuk feedback. Form kompleks memakai React Hook Form + Zod resolver.
- Import `lib/supabase/admin.ts` hanya boleh dari server actions/route handlers; tidak pernah dari Client Component.

#### 5.5 Component Inventory

**5.5.1 Primitives (shadcn/ui, tambahkan saat dibutuhkan)**
`accordion`, `alert`, `alert-dialog`, `avatar`, `badge`, `button` (sudah ada), `card`, `checkbox`, `dialog`, `dropdown-menu`, `form`, `input`, `label`, `pagination`, `progress`, `radio-group`, `select`, `separator`, `sheet`, `skeleton`, `sonner`, `switch`, `table`, `tabs`, `textarea`, `tooltip`.

**5.5.2 Layout &amp; Global**


| Component         | Path                          | Type   | Fungsi                                    | Props kunci                       |
| ----------------- | ----------------------------- | ------ | ----------------------------------------- | --------------------------------- |
| `SiteHeader`      | `layout/site-header.tsx`      | Client | Logo, nav, search, wallet chip, user menu | `user`, `balanceUsd`              |
| `SiteFooter`      | `layout/site-footer.tsx`      | RSC    | Link, metode crypto, legal                | —                                 |
| `MobileNav`       | `layout/mobile-nav.tsx`       | Client | Sheet navigasi + search                   | `open`, `onOpenChange`            |
| `AnnouncementBar` | `layout/announcement-bar.tsx` | Client | Promo fee wallet, dismissible             | `message`                         |
| `AdminSidebar`    | `layout/admin-sidebar.tsx`    | Client | Navigasi admin + active state             | `role`                            |
| `AdminTopbar`     | `layout/admin-topbar.tsx`     | Client | Search, role switcher, user menu          | `user`                            |
| `PageHeader`      | `layout/page-header.tsx`      | RSC    | Judul, deskripsi, actions                 | `title`, `description`, `actions` |
| `Container`       | `layout/container.tsx`        | RSC    | Max-width + gutter                        | `size`                            |
| `EmptyState`      | `layout/empty-state.tsx`      | RSC    | Ikon, judul, deskripsi, CTA               | `icon`, `title`, `action`         |
| `ErrorState`      | `layout/error-state.tsx`      | Client | Error + retry                             | `error`, `reset`                  |
| `NotFoundState`   | `layout/not-found-state.tsx`  | RSC    | 404 + CTA                                 | —                                 |
| `DemoControls`    | `layout/demo-controls.tsx`    | Client | Switch role + reset mock (mock-only)      | —                                 |


**5.5.3 Storefront**


| Component            | Path                             | Type   | Fungsi                              | Props kunci                                                   |
| -------------------- | -------------------------------- | ------ | ----------------------------------- | ------------------------------------------------------------- |
| `Hero`               | `store/hero.tsx`                 | RSC    | Headline, CTA, mini fee panel       | `feeConfig`                                                   |
| `FeeComparison`      | `store/fee-comparison.tsx`       | RSC    | Band 5% vs 3% vs 0%                 | `config`                                                      |
| `TrustStrip`         | `store/trust-strip.tsx`          | RSC    | 4 trust badges                      | —                                                             |
| `CategoryGrid`       | `store/category-grid.tsx`        | RSC    | 6 kartu kategori                    | `categories`                                                  |
| `FeaturedProducts`   | `store/featured-products.tsx`    | RSC    | 8 produk unggulan                   | `products`                                                    |
| `HowItWorks`         | `store/how-it-works.tsx`         | RSC    | 3 langkah                           | —                                                             |
| `ProductCard`        | `store/product-card.tsx`         | RSC    | Media, nama, harga, badge           | `product`, `stock`, `priority`                                |
| `ProductGrid`        | `store/product-grid.tsx`         | RSC    | Grid responsive + skeleton          | `products`                                                    |
| `SearchInput`        | `store/search-input.tsx`         | Client | Debounced search → URL              | `defaultValue`                                                |
| `CategoryPills`      | `store/category-pills.tsx`       | Client | Filter kategori                     | `categories`, `active`                                        |
| `SortSelect`         | `store/sort-select.tsx`          | Client | Sorting → URL                       | `value`                                                       |
| `ActiveFilterChips`  | `store/active-filter-chips.tsx`  | Client | Hapus filter satu per satu          | `filters`                                                     |
| `Pagination`         | `store/pagination.tsx`           | Client | Prev/next + page                    | `page`, `totalPages`                                          |
| `ProductGallery`     | `store/product-gallery.tsx`      | Client | Gambar utama + thumb                | `media`                                                       |
| `StockBadge`         | `store/stock-badge.tsx`          | RSC    | In stock / low / out                | `count`, `show`                                               |
| `DeliveryBadge`      | `store/delivery-badge.tsx`       | RSC    | Instant / Manual / Made to order    | `method`                                                      |
| `FeeComparisonPanel` | `store/fee-comparison-panel.tsx` | Client | 3 baris biaya + hemat 2%            | `subtotal`, `config`, `balanceUsd`                            |
| `BuyPanel`           | `store/buy-panel.tsx`            | Client | Qty, kupon, metode, total, CTA      | `product`, `stock`, `balanceUsd`, `config`, `isAuthenticated` |
| `QuantitySelector`   | `store/quantity-selector.tsx`    | Client | −/+ dengan clamp                    | `value`, `max`                                                |
| `CouponInput`        | `store/coupon-input.tsx`         | Client | Validasi &amp; apply kupon          | `onApply`, `isValidating`                                     |
| `OrderSummary`       | `store/order-summary.tsx`        | RSC    | Breakdown subtotal/diskon/fee/total | `quote`                                                       |
| `RelatedProducts`    | `store/related-products.tsx`     | RSC    | 4 produk sekategori                 | `products`                                                    |


**5.5.4 Payment, Wallet &amp; Orders**


| Component              | Path                                 | Type   | Fungsi                           | Props kunci                       |
| ---------------------- | ------------------------------------ | ------ | -------------------------------- | --------------------------------- |
| `TopupAmountPicker`    | `payment/topup-amount-picker.tsx`    | Client | Preset + custom + validasi       | `min`, `max`, `value`, `onChange` |
| `TopupSummary`         | `payment/topup-summary.tsx`          | Client | Fee 3%, total, saldo diterima    | `amountUsd`, `feePercent`         |
| `PaySummary`           | `payment/pay-summary.tsx`            | RSC    | Item, fee, total, expiry         | `order`                           |
| `QrCode`               | `payment/qr-code.tsx`                | Client | QR alamat/URI                    | `value`, `size`                   |
| `CopyField`            | `payment/copy-field.tsx`             | Client | Alamat + copy + toast            | `label`, `value`                  |
| `PaymentCountdown`     | `payment/payment-countdown.tsx`      | Client | mm:ss + expired                  | `expiresAt`                       |
| `PaymentStatusStepper` | `payment/payment-status-stepper.tsx` | Client | Waiting → Confirming → Paid      | `status`                          |
| `PaymentPoller`        | `payment/payment-poller.tsx`         | Client | Poll 5s + refresh manual         | `orderId`, `initialStatus`        |
| `ExpiredInvoicePanel`  | `payment/expired-invoice-panel.tsx`  | Client | Info expired + kredit + CTA baru | `paidUsd`, `creditedUsd`          |
| `WalletBalanceCard`    | `wallet/wallet-balance-card.tsx`     | RSC    | Saldo + CTA top-up               | `balanceUsd`                      |
| `LedgerTable`          | `wallet/ledger-table.tsx`            | RSC    | Mutasi + saldo setelah           | `transactions`                    |
| `TransactionBadge`     | `wallet/transaction-badge.tsx`       | RSC    | Warna + label tipe               | `type`                            |
| `TopupBanner`          | `wallet/topup-banner.tsx`            | Client | Invoice pending                  | `orderId`, `expiresAt`            |
| `OrderStatusTabs`      | `orders/order-status-tabs.tsx`       | Client | Tab + count                      | `counts`, `active`                |
| `OrdersTable`          | `orders/orders-table.tsx`            | RSC    | Desktop table                    | `orders`                          |
| `OrdersMobileList`     | `orders/orders-mobile-list.tsx`      | RSC    | Kartu mobile                     | `orders`                          |
| `OrderStatusBadge`     | `orders/order-status-badge.tsx`      | RSC    | Label + warna status             | `status`                          |
| `OrderTimeline`        | `orders/order-timeline.tsx`          | RSC    | Riwayat status                   | `order`                           |
| `FeeBreakdown`         | `orders/fee-breakdown.tsx`           | RSC    | Rincian biaya                    | `order`                           |
| `RevealCodeCard`       | `orders/reveal-code-card.tsx`        | Client | Blur → reveal → copy             | `items`, `revealed`               |


**5.5.5 Admin**


| Component            | Path                             | Type   | Fungsi                       | Props kunci                     |
| -------------------- | -------------------------------- | ------ | ---------------------------- | ------------------------------- |
| `StatCard`           | `admin/stat-card.tsx`            | RSC    | KPI + delta                  | `label`, `value`, `delta`       |
| `AlertCard`          | `admin/alert-card.tsx`           | RSC    | Peringatan operasional       | `type`, `count`, `href`         |
| `AdminOrderTable`    | `admin/order-table.tsx`          | RSC    | Tabel order + status         | `orders`                        |
| `ProductTable`       | `admin/product-table.tsx`        | RSC    | Produk + stock + toggle      | `products`                      |
| `ProductFilters`     | `admin/product-filters.tsx`      | Client | Search/status/delivery       | `categories`                    |
| `StatusToggle`       | `admin/status-toggle.tsx`        | Client | Aktif/nonaktif optimistic    | `productId`, `active`           |
| `ProductForm`        | `admin/product-form.tsx`         | Client | Create/edit + Zod            | `mode`, `product`, `categories` |
| `MediaUploaderMock`  | `admin/media-uploader-mock.tsx`  | Client | URL/gambar mock + preview    | `value`, `onChange`             |
| `StockStats`         | `admin/stock-stats.tsx`          | RSC    | Total/available/delivered    | `stats`                         |
| `StockBatchUpload`   | `admin/stock-batch-upload.tsx`   | Client | Parse CSV + preview + import | `productId`                     |
| `StockItemsTable`    | `admin/stock-items-table.tsx`    | RSC    | Item ter-mask                | `items`                         |
| `RevealSecretDialog` | `admin/reveal-secret-dialog.tsx` | Client | Konfirmasi + copy            | `itemId`                        |
| `FulfillmentDialog`  | `admin/fulfillment-dialog.tsx`   | Client | Catatan + lampiran mock      | `orderId`                       |
| `AmlReviewPanel`     | `admin/aml-review-panel.tsx`     | Client | Risk score + approve/reject  | `payment`                       |
| `CreditWalletDialog` | `admin/credit-wallet-dialog.tsx` | Client | Nominal + alasan             | `userId`, `orderId`             |
| `CouponFormDialog`   | `admin/coupon-form-dialog.tsx`   | Client | Create/edit kupon            | `coupon`                        |
| `FeeSettingsForm`    | `admin/fee-settings-form.tsx`    | Client | Fee + live preview + dirty   | `initial`                       |
| `SaveBar`            | `admin/save-bar.tsx`             | Client | Save/reset sticky            | `dirty`, `saving`               |
| `PaymentEventDrawer` | `admin/payment-event-drawer.tsx` | Client | Event log + payload          | `paymentId`                     |
| `AuditLogTable`      | `admin/audit-log-table.tsx`      | RSC    | Aksi admin                   | `logs`                          |
| `DiffDrawer`         | `admin/diff-drawer.tsx`          | Client | Before/after JSON            | `changes`                       |


#### 5.6 Design Tokens

**Colors (dark-only; implement as `:root`/`.dark` CSS variables):**


| Token                  | Hex        | Pemakaian                      |
| ---------------------- | ---------- | ------------------------------ |
| `--background`         | `#0A0C10`  | Latar halaman                  |
| `--card`               | `#12151C`  | Kartu, panel                   |
| `--secondary`          | `#171B24`  | Hover, header tabel            |
| `--border`             | `#242A36`  | Border 1px                     |
| `--foreground`         | `#E8EBF2`  | Teks utama                     |
| `--muted-foreground`   | `#98A1B3`  | Teks sekunder                  |
| `--primary`            | `#7C5CFF`  | CTA utama, focus ring          |
| `--primary-foreground` | `#FFFFFF`  | Teks di CTA                    |
| `--accent`             | `#22D3EE`  | Info pembayaran, link          |
| `--success`            | `#34D399`  | Delivered/paid                 |
| `--warning`            | `#FBBF24`  | Pending/manual                 |
| `--danger`             | `#FB7185`  | On hold/error                  |
| `--radius`             | `0.625rem` | Basis shadcn (sudah terpasang) |


- Kartu memakai `rounded-xl`; pill `rounded-full`; input `rounded-md`.
- Gradient hero: radial violet 20% opacity di kiri atas + cyan 10% di kanan bawah; tanpa animasi.
- Status tidak boleh hanya mengandalkan warna: selalu ada ikon dan/atau label.
- Light mode tidak dipakai; class `.dark` selalu aktif di `<html>`.

**Typography:**


| Peran                 | Font       | Size / Line-height          | Weight  |
| --------------------- | ---------- | --------------------------- | ------- |
| Display / Hero        | Geist Sans | 56/64 desktop, 36/44 mobile | 600     |
| Page title            | Geist Sans | 32/40                       | 600     |
| Section title         | Geist Sans | 24/32                       | 600     |
| Body                  | Geist Sans | 16/24                       | 400     |
| Small / meta          | Geist Sans | 14/20                       | 400     |
| Caption / label       | Geist Sans | 12/16                       | 500     |
| Code, alamat, nominal | Geist Mono | 14/20                       | 400–500 |


- `--font-sans` diarahkan ke `--font-geist-sans`; `--font-mono` ke `--font-geist-mono` (sudah dimuat di `layout.tsx`).
- Semua nominal memakai `tabular-nums`.

**Spacing &amp; layout:**

- Skala 4px; section landing 96px desktop / 56px mobile; gap grid 16–24px.
- Store container 1200px; gutter 16/24/32px.
- Header tinggi 64px, sticky, backdrop blur + border bawah.
- Admin sidebar 260px; konten max 1440px; padding 24–32px.
- Breakpoint: `sm 640`, `md 768`, `lg 1024`, `xl 1280`, `2xl 1536`.
- Grid produk: 1 kolom &lt;640, 2 @640, 3 @1024, 4 @1280.

**Motion:** transisi 150ms (hover/focus) dan 200ms (panel/dialog); `ease-out`; tidak ada parallax/auto-carousel; `prefers-reduced-motion: reduce` menonaktifkan transform/animasi.

#### 5.7 Page Blueprints

**Storefront**

- **`/` Landing** — Announcement bar → hero 2 kolom (copy + fee mini-card) → trust strip → kategori → featured (8) → band fee wallet → how it works → FAQ preview → footer. Mobile: hero 1 kolom, CTA full-width, kategori horizontal scroll.
- **`/products`** — Page header + search + category pills + price range pills + sort → active chips → result count → grid → pagination. States: skeleton grid, empty (reset CTA), invalid params fallback.
- **`/products/[slug]`** — Breadcrumb → 2 kolom: galeri sticky (kiri) dan info (kanan). Info: kategori, judul, harga, badge stok/delivery, fee panel, buy panel, deskripsi, what-you-get, trust note. Bawah: related products. Mobile: galeri di atas, buy bar sticky bawah.
- **`/login`** — Split: panel brand (benefit + trust) dan card form. Email → "Check your email". Divider "or". Discord button. Footer terms. Error inline. Role switcher demo di bawah card (mock-only).
- **`/auth/error`** — Card terpusat: ikon, pesan, tombol "Back to login".
- **`/wallet`** — Header + kartu saldo besar (gradient halus) + CTA top-up → penjelasan fee 3 baris → ledger (filter tipe, pagination). Banner pending top-up di atas ledger jika ada.
- **`/wallet/topup`** — 2 kolom: kiri form (preset, custom, validasi, ringkasan fee), kanan panel "What you get" + fee explainer + security note. Mobile: summary sticky bawah.
- **`/pay/[orderId]`** — 2 kolom: kiri kartu pembayaran (stepper, QR, amount, network, address, countdown, warning, actions, demo controls mock), kanan ringkasan order + expires + help. Semua state terminal punya panel khusus.
- **`/orders`** — Header + tabs + list. Desktop tabel (order, produk, total, metode, status, tanggal); mobile kartu. Empty state.
- **`/orders/[id]`** — Back link → header status + timeline → grid: line item + fee breakdown (kiri), payment/delivery panel (kanan). Kode di panel "Your codes". State expired/on hold punya notice.
- **`/account`** — Profile card, linked accounts, session, sign out (P1).
- **`/faq`** — Accordion 5 grup: Fees &amp; Wallet, Payments, Delivery, Refunds, Account (P1).
- **`/terms`, `/privacy`** — Prose, last updated, print-friendly (P2).

**Admin**

- **`/admin`** — 4 stat cards → 3 alert cards → grid recent orders (2/3) + top products (1/3) → quick actions.
- **`/admin/products`** — Header + "New product" → filter bar → tabel (produk, harga, stok, delivery, status toggle, updated) → row menu → empty state.
- **`/admin/products/new` &amp; `/[id]`** — Form sections: Basics, Media, Pricing, Delivery, Visibility; sidebar ringkasan + stock link + danger zone (edit). Sticky save bar saat dirty.
- **`/admin/products/[id]/stock`** — 3 stat cards → upload card (dropzone + preview error) → batch table → item table (masked) + reveal dialog.
- **`/admin/orders`** — Tabs status + filter (purpose, search) → tabel → row click detail. Empty per tab.
- **`/admin/orders/[id]`** — Header (order number, status, actions) → summary + buyer + fee → payment &amp; AML → event timeline → fulfillment panel.
- **`/admin/coupons`** — Header + create → tabel (code, type, value, usage, period, status) → dialog create/edit → exhausted/expired badges.
- **`/admin/settings`** — Sections: Fees, Invoices, Top-up limits, Compliance → live preview → sticky save bar → unsaved confirm.
- **`/admin/payments`** — Filter status → tabel → drawer event log + payload + reverify (P1).
- **`/admin/audit-logs`** — Filter action/actor → tabel → diff drawer (P1).

#### 5.8 Copy Deck (English UI)


| Konteks       | Copy                                                                                                                                                          |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hero H1       | "Level up your game. Pay with crypto."                                                                                                                        |
| Hero sub      | "Instant game keys, currency, and pro boosting. Top up once and skip the 5% checkout fee."                                                                    |
| Primary CTA   | "Browse the store"                                                                                                                                            |
| Secondary CTA | "Top up wallet"                                                                                                                                               |
| Fee labels    | "Direct purchase · +5%", "Wallet top-up · +3%", "Wallet checkout · 0%", "Save 2% with wallet"                                                                 |
| Product CTA   | "Buy now with crypto", "Pay with wallet", "Top up to pay with wallet", "Sign in to continue", "Out of stock"                                                  |
| Payment       | "Send exactly {amount} {currency}", "Rate locked for {mm:ss}", "Waiting for payment", "Payment detected — confirming", "Payment confirmed", "Invoice expired" |
| Empty orders  | "No orders yet" / "Everything you buy will appear here."                                                                                                      |
| AML hold      | "Payment received. We're reviewing it before delivery."                                                                                                       |
| Admin         | "Save changes", "Unsaved changes", "Import stock", "Mark as delivered", "Approve payment", "Reject and refund to wallet"                                      |
| Error         | "Something went wrong. Try again."                                                                                                                            |


**Status label mapping (wajib konsisten):**


| Order status      | Label              | Warna   |
| ----------------- | ------------------ | ------- |
| `pending_payment` | Awaiting payment   | warning |
| `paid`            | Paid               | accent  |
| `fulfilling`      | Preparing delivery | primary |
| `fulfilled`       | Delivered          | success |
| `expired`         | Expired            | muted   |
| `cancelled`       | Cancelled          | muted   |
| `on_hold`         | Under review       | danger  |



| Payment status          | Label               |
| ----------------------- | ------------------- |
| `created`, `waiting`    | Waiting for payment |
| `confirming`            | Confirming on-chain |
| `confirmed`, `finished` | Paid                |
| `partially_paid`        | Partially paid      |
| `expired`               | Expired             |
| `failed`                | Failed              |
| `hold`                  | On hold             |


#### 5.9 API Contract Consumed (future)


| Frontend action          | Endpoint (PRD-MASTER)              | Dipakai di                  |
| ------------------------ | ---------------------------------- | --------------------------- |
| Buat order beli langsung | `POST /api/orders`                 | BuyPanel                    |
| Buat order top-up        | `POST /api/wallet/topup`           | Topup form                  |
| Validasi kupon           | `POST /api/coupons/validate`       | CouponInput                 |
| Reverify payment         | `POST /api/payments/[id]/reverify` | Payment page, admin payment |
| IPN / cron               | server-only                        | tidak dipanggil frontend    |


- Mock adapter meniru bentuk respons sukses/error yang sama; error shape: `{ error: { code, message, field? } }`.
- Frontend tidak pernah memanggil NOWPayments langsung.
- Semua nominal dikirim/diterima sebagai **number USD 2 desimal**; countdown memakai ISO timestamp.

#### 5.10 Accessibility, Performance &amp; SEO Notes

- Skip link "Skip to content"; landmark `header/nav/main/footer`; satu `h1` per halaman.
- Fokus ring 2px `--primary` + offset 2px; jangan menghapus outline.
- Countdown: `role="timer"` + `aria-live="polite"` (update per menit, bukan per detik, agar tidak spam screen reader).
- Dialog: focus trap (shadcn), `aria-labelledby`, tombol close berlabel.
- Tabel admin: `<caption>` tersembunyi, header `scope="col"`, kolom aksi punya label.
- Gambar: `next/image`, `sizes` sesuai grid, `priority` hanya hero/LCP; placeholder SVG lokal (tanpa domain eksternal).
- Jangan mengirim seluruh data admin ke client: filter/sort dilakukan di server (mock adapter).
- `noindex` untuk `/admin`, `/orders`, `/pay`, `/wallet`, `/account`; sitemap hanya katalog publik.
- Halaman publik memakai `generateMetadata` + Open Graph; produk memakai JSON-LD `Product` dengan `offers.priceCurrency = "USD"`.

---

### 6. Frontend Data Model &amp; Mock Data

> Tidak ada tabel SQL di dokumen ini. Semua tipe adalah kontrak UI terhadap data mock (dan nanti API/Supabase).

#### 6.1 TypeScript Types

```ts
export type ProductType = "goods" | "service";
export type DeliveryMethod = "auto" | "manual";
export type PaymentMethod = "crypto" | "wallet_balance";
export type OrderPurpose = "purchase" | "wallet_topup";
export type OrderStatus =
  | "pending_payment" | "paid" | "fulfilling" | "fulfilled"
  | "expired" | "cancelled" | "on_hold";
export type PaymentStatus =
  | "created" | "waiting" | "confirming" | "confirmed" | "finished"
  | "partially_paid" | "expired" | "failed" | "hold";
export type TransactionType =
  | "topup" | "purchase" | "refund" | "overpayment_credit" | "adjustment";
export type CouponType = "percent" | "fixed";
export type UserRole = "customer" | "admin";

export interface Profile {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  discordId?: string;
  discordUsername?: string;
  role: UserRole;
  createdAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  sortOrder: number;
  productCount: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  description: string;
  categoryId: string;
  category?: Category;
  productType: ProductType;
  priceUsd: number;
  isActive: boolean;
  deliveryMethod: DeliveryMethod;
  mediaUrls: string[];
  showStock: boolean;
  stockAvailable: number | null; // null untuk service
  createdAt: string;
  updatedAt: string;
}

export interface FeeConfig {
  feeTopupPercent: number;      // default 3
  feeDirectPercent: number;     // default 5
  invoiceExpiryMinutes: number; // default 20
  topupMinUsd: number;          // default 1
  topupMaxUsd: number;          // default 5000
  amlHoldEnabled: boolean;      // default true
}

export interface Coupon {
  id: string;
  code: string;
  discountType: CouponType;
  discountValue: number;
  minSubtotal: number;
  usageLimit: number | null;
  usedCount: number;
  startsAt: string;
  expiresAt: string;
  isActive: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  purpose: OrderPurpose;
  productId?: string;
  product?: Product;
  quantity: number;
  unitPriceUsd: number;
  couponId?: string;
  couponCode?: string;
  discountAmount: number;
  subtotal: number;
  feePercent: number;
  feeAmount: number;
  totalUsd: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  deliveryMethod: DeliveryMethod;
  fulfillmentNote?: string;
  fulfilledAt?: string;
  expiresAt?: string;
  createdAt: string;
  payment?: Payment;
  codes?: DeliveredCode[];
}

export interface Payment {
  id: string;
  orderId: string;
  provider: "nowpayments";
  invoiceId: string;
  payCurrency: string;
  payNetwork: string;
  payAddress: string;
  priceAmountUsd: number;
  expectedAmount: number;
  actuallyAmount?: number;
  status: PaymentStatus;
  amlChecked: boolean;
  amlResult?: { riskScore: number; riskLevel: "low" | "medium" | "high"; flags: string[] };
  txid?: string;
  expiresAt: string;
  paidAt?: string;
  events: PaymentEvent[];
}

export interface PaymentEvent {
  id: string;
  paymentId: string;
  eventStatus: PaymentStatus;
  verified: boolean;
  payload: Record<string, unknown>;
  createdAt: string;
}

export interface WalletTransaction {
  id: string;
  userId: string;
  orderId?: string;
  type: TransactionType;
  amount: number;        // positif = masuk
  feeAmount: number;
  balanceAfter: number;
  note?: string;
  createdAt: string;
}

export interface DeliveredCode {
  id: string;
  masked: string;     // tampil sebelum reveal, cth. ****-****-A1B2
  revealed?: string;  // hanya diisi setelah reveal
  deliveredAt?: string;
}

export interface StockBatch {
  id: string;
  productId: string;
  filename: string;
  totalCount: number;
  importedBy: string;
  createdAt: string;
}

export interface StockItem {
  id: string;
  productId: string;
  batchId: string;
  masked: string;
  status: "available" | "reserved" | "delivered";
  orderId?: string;
  deliveredAt?: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorEmail: string;
  action: string;
  entity: string;
  entityId: string;
  changes: Record<string, { before: unknown; after: unknown }>;
  createdAt: string;
}

export interface FeeQuote {
  subtotal: number;
  discount: number;
  feePercent: number;
  feeAmount: number;
  total: number;
}
```

#### 6.2 Fee &amp; Formatting Rules (frontend)

- Hitung dalam **integer cents**, pembulatan half-up, lalu tampilkan 2 desimal.
- `calcDirectTotal(subtotal, feeDirectPercent)` → fee = subtotal × pct; total = subtotal + fee.
- `calcTopupTotal(amount, feeTopupPercent)` → fee = amount × pct; total = amount + fee; saldo diterima = amount.
- `applyCoupon(subtotal, coupon)` → diskon persen/fixed, tidak boleh &lt;0; fee purchase dihitung setelah diskon.
- Wallet checkout: fee tambahan **0%**.
- Contoh baku:


| Skenario                 | Perhitungan          | Total                          |
| ------------------------ | -------------------- | ------------------------------ |
| Direct, produk $9.99     | 9.99 + 5% (0.50)     | **$10.49**                     |
| Top-up $9.99             | 9.99 + 3% (0.30)     | **$10.29** (saldo masuk $9.99) |
| Wallet checkout $9.99    | 9.99 + 0%            | **$9.99**                      |
| Top-up $100              | 100 + 3% (3.00)      | **$103.00** (saldo masuk $100) |
| Kupon 10% di $50, direct | (50 − 5) + 5% (2.25) | **$47.25**                     |


- `formatUsd(1234.5)` → `$1,234.50`; nominal crypto memakai 2–8 desimal sesuai aset.
- Semua nominal di API/mock disimpan sebagai number USD; jangan menyimpan string berformat.

#### 6.3 UI State Schemas

```ts
export interface CatalogFilters {
  q?: string;
  category?: string;
  sort?: "popular" | "price_asc" | "price_desc" | "newest";
  page?: number; // 1-based
}

export interface CheckoutDraft {
  productId: string;
  quantity: number;
  couponCode?: string;
  paymentMethod: PaymentMethod;
}

export interface TopupDraft {
  amountUsd: number | "";
}

export interface PayPollState {
  status: PaymentStatus;
  attempts: number;
  lastCheckedAt?: string;
}

export interface AdminOrderFilters {
  status?: OrderStatus | "all";
  purpose?: OrderPurpose | "all";
  q?: string;
}

export interface AdminProductFilters {
  q?: string;
  category?: string;
  status?: "all" | "active" | "inactive";
  delivery?: "all" | DeliveryMethod;
}
```

**Zod schemas (nama &amp; aturan):**

- `productFormSchema`: name 3–80, slug regex `^[a-z0-9-]+$` unik, price &gt;0, description ≥20, media ≤5, delivery enum, active boolean.
- `buySchema`: quantity 1–99, method enum, coupon regex `^[A-Z0-9-]{3,20}$` opsional.
- `topupSchema`: amount 1–5000 (mengikuti config), 2 desimal.
- `couponFormSchema`: code uppercase 3–20, value &gt;0 (percent ≤100), min ≥0, limit ≥1/null, end &gt; start.
- `feeSettingsSchema`: fee 0–25, expiry 5–120, topupMin ≥1, topupMax &gt; min.
- `stockBatchSchema`: file `.csv|.txt`, ≤1MB, ≥1 baris valid, tanpa duplikat.
- `fulfillmentSchema`: note 5–500, attachment opsional (mock metadata).
- `creditWalletSchema`: amount &gt;0 ≤$5000, reason 5–200.

#### 6.4 Mock Fixtures

**Settings (default):**


| Key                  | Value |
| -------------------- | ----- |
| feeTopupPercent      | 3     |
| feeDirectPercent     | 5     |
| invoiceExpiryMinutes | 20    |
| topupMinUsd          | 1     |
| topupMaxUsd          | 5000  |
| amlHoldEnabled       | true  |


**Profiles:**


| ID               | Nama        | Email                                       | Role     | Discord      | Wallet  |
| ---------------- | ----------- | ------------------------------------------- | -------- | ------------ | ------- |
| `usr_customer`   | Alex Rivera | [alex@example.com](mailto:alex@example.com) | customer | `alexrvn`    | $100.92 |
| `usr_customer_2` | Mika Tan    | [mika@example.com](mailto:mika@example.com) | customer | —            | $12.00  |
| `usr_admin`      | 7PHANTOM Admin  | [admin@7phantom.gg](mailto:admin@7phantom.gg)       | admin    | `coba_admin` | $0.00   |


**Categories (6):** Game Keys, In-Game Currency, Items &amp; Skins, Gift Cards, Boosting &amp; Coaching, Accounts.

**Products (16, harga USD):**


| Slug                     | Nama                                      | Kategori                | Tipe    | Harga | Delivery | Aktif  | Stok |
| ------------------------ | ----------------------------------------- | ----------------------- | ------- | ----- | -------- | ------ | ---- |
| `valorant-1000-vp`       | Valorant 1,000 VP                         | In-Game Currency        | goods   | 9.99  | auto     | yes    | 142  |
| `steam-wallet-50`        | Steam Wallet $50                          | Gift Cards              | goods   | 52.00 | auto     | yes    | 40   |
| `elden-ring-sote`        | Elden Ring: Shadow of the Erdtree (Steam) | Game Keys               | goods   | 34.99 | auto     | yes    | 38   |
| `fortnite-2800-vbucks`   | Fortnite 2,800 V-Bucks                    | In-Game Currency        | goods   | 19.99 | auto     | yes    | 0    |
| `lol-3200-rp`            | League of Legends 3,200 RP                | In-Game Currency        | goods   | 21.50 | auto     | yes    | 76   |
| `cs2-prime`              | CS2 Prime Status Upgrade                  | Game Keys               | goods   | 14.99 | auto     | yes    | 25   |
| `genshin-1980-crystals`  | Genshin Impact 1,980 Genesis Crystals     | In-Game Currency        | goods   | 29.99 | auto     | yes    | 54   |
| `diablo-iv-battlenet`    | Diablo IV (Battle.net)                    | Game Keys               | goods   | 39.99 | auto     | yes    | 12   |
| `apex-2150-coins`        | Apex Legends 2,150 Apex Coins             | In-Game Currency        | goods   | 19.99 | auto     | yes    | 90   |
| `rocket-league-1500`     | Rocket League 1,500 Credits               | In-Game Currency        | goods   | 9.49  | auto     | yes    | 63   |
| `cs2-ak-redline`         | CS2 AK-47 Redline (Factory New)           | Items &amp; Skins       | goods   | 42.00 | manual   | yes    | 5    |
| `valorant-rank-boost`    | Valorant Rank Boost: Gold → Platinum      | Boosting &amp; Coaching | service | 49.00 | manual   | yes    | —    |
| `wow-mythic-coaching`    | WoW Mythic+ Coaching (1 Hour)             | Boosting &amp; Coaching | service | 35.00 | manual   | yes    | —    |
| `minecraft-java-account` | Minecraft Java Account (Full Access)      | Accounts                | goods   | 24.99 | manual   | yes    | 3    |
| `nintendo-eshop-25`      | Nintendo eShop $25                        | Gift Cards              | goods   | 26.50 | auto     | yes    | 40   |
| `new-world-aeternum`     | New World: Aeternum (Steam)               | Game Keys               | goods   | 29.99 | auto     | **no** | 18   |


**Orders (14, termasuk 2 top-up):**


| Order             | Status           | Metode | Item                   | Subtotal | Fee       | Total  | Catatan                       |
| ----------------- | ---------------- | ------ | ---------------------- | -------- | --------- | ------ | ----------------------------- |
| ORD-20261018-0001 | pending\_payment | crypto | Valorant VP ×1         | 9.99     | 0.50 (5%) | 10.49  | invoice aktif                 |
| ORD-20261018-0002 | paid             | crypto | Steam Wallet $50       | 52.00    | 2.60      | 54.60  | paid                          |
| ORD-20261018-0003 | fulfilling       | crypto | Valorant Rank Boost    | 49.00    | 2.45      | 51.45  | manual queue                  |
| ORD-20261018-0004 | fulfilled        | wallet | Fortnite 2,800 V-Bucks | 19.99    | 0.00      | 19.99  | auto                          |
| ORD-20261017-0005 | expired          | crypto | Diablo IV              | 39.99    | 2.00      | 41.99  | tidak dibayar                 |
| ORD-20261017-0006 | on\_hold         | crypto | Nintendo eShop $25     | 26.50    | 1.33      | 27.83  | AML high                      |
| ORD-20261017-0007 | fulfilled        | crypto | Genshin 1,980          | 29.99    | 1.50      | 31.49  | auto                          |
| ORD-20261016-0008 | cancelled        | crypto | CS2 Prime              | 14.99    | 0.75      | 15.74  | user cancel                   |
| ORD-20261016-0009 | fulfilled        | wallet | Apex 2,150             | 19.99    | 0.00      | 19.99  | auto                          |
| ORD-20261016-0010 | expired          | crypto | LoL 3,200 RP           | 21.50    | 1.08      | 22.58  | underpaid $10 → wallet credit |
| ORD-20261015-0011 | fulfilled        | wallet | LoL 3,200 RP           | 21.50    | 0.00      | 21.50  | auto                          |
| ORD-20261015-0012 | fulfilled        | crypto | Rocket League 1,500    | 9.49     | 0.47      | 9.96   | auto                          |
| ORD-20261018-0013 | fulfilled        | crypto | Wallet top-up $150     | 150.00   | 4.50 (3%) | 154.50 | saldo masuk                   |
| ORD-20261017-0014 | expired          | crypto | Wallet top-up $25      | 25.00    | 0.75      | 25.75  | tidak dibayar                 |


**Wallet ledger (saldo akhir $100.92):**


| Waktu             | Tipe                            | Amount  | Fee  | Balance after | Order      |
| ----------------- | ------------------------------- | ------- | ---- | ------------- | ---------- |
| 2026-10-17T15:05Z | refund (underpaid order credit) | +10.00  | 0.00 | 100.92        | ORD-…-0010 |
| 2026-10-17T12:33Z | overpayment\_credit             | +2.40   | 0.00 | 90.92         | ORD-…-0002 |
| 2026-10-16T19:10Z | purchase                        | −19.99  | 0.00 | 88.52         | ORD-…-0004 |
| 2026-10-16T08:45Z | purchase                        | −19.99  | 0.00 | 108.51        | ORD-…-0009 |
| 2026-10-15T11:20Z | purchase                        | −21.50  | 0.00 | 128.50        | ORD-…-0011 |
| 2026-10-15T10:02Z | topup                           | +150.00 | 4.50 | 150.00        | ORD-…-0013 |


**Payments (contoh):**


| Payment   | Order      | Status          | Aset / Network | Expected | Actual                 | AML           |
| --------- | ---------- | --------------- | -------------- | -------- | ---------------------- | ------------- |
| `pay_001` | ORD-…-0001 | waiting         | USDT / TRC20   | 10.49    | —                      | unchecked     |
| `pay_002` | ORD-…-0002 | finished        | USDT / TRC20   | 54.60    | 57.00 (overpaid +2.40) | low           |
| `pay_003` | ORD-…-0006 | hold            | BTC / Bitcoin  | 0.00041  | 0.00041                | **high (82)** |
| `pay_004` | ORD-…-0010 | partially\_paid | USDT / TRC20   | 22.58    | 10.00                  | low           |


**Alamat &amp; QR mock:** `TQ8xV9m4K2pR7sL1dC6nH3wF5jB0aE2` (USDT TRC20). QR berisi alamat + amount; demo hanya, tidak pernah menerima dana nyata.

**Coupons:**


| Code      | Tipe    | Nilai | Min   | Limit | Used | Periode      | Aktif           |
| --------- | ------- | ----- | ----- | ----- | ---- | ------------ | --------------- |
| WELCOME10 | percent | 10%   | 15.00 | 500   | 132  | Oct 1–Nov 30 | yes             |
| CRYPTO5   | fixed   | 5.00  | 50.00 | 200   | 41   | Oct 1–Dec 31 | yes             |
| SUMMER25  | percent | 25%   | 0.00  | 100   | 100  | Sep 1–Oct 31 | yes (exhausted) |
| OLD20     | percent | 20%   | 0.00  | —     | 87   | Sep 1–Oct 1  | no (expired)    |


**Stock batches:**


| Batch  | Produk            | File               | Total | Tersedia | Delivered | Imported |
| ------ | ----------------- | ------------------ | ----- | -------- | --------- | -------- |
| SB-001 | Valorant 1,000 VP | valorant-oct12.csv | 200   | 142      | 58        | Oct 12   |
| SB-002 | Steam Wallet $50  | steam-oct10.txt    | 100   | 40       | 60        | Oct 10   |
| SB-003 | Diablo IV         | diablo-oct08.csv   | 40    | 12       | 28        | Oct 8    |


**Contoh item stok (ter-mask):** `****-****-A1B2` (available), `****-****-C9D4` (delivered), `****-****-F7E8` (reserved).

**Audit logs:**


| Waktu        | Actor                                 | Action          | Entity                   | Changes                 |
| ------------ | ------------------------------------- | --------------- | ------------------------ | ----------------------- |
| Oct 18 08:12 | [admin@7phantom.gg](mailto:admin@7phantom.gg) | product.update  | Valorant 1,000 VP        | price 9.49 → 9.99       |
| Oct 12 14:03 | [admin@7phantom.gg](mailto:admin@7phantom.gg) | stock.import    | SB-001                   | +200 items              |
| Oct 17 10:22 | [admin@7phantom.gg](mailto:admin@7phantom.gg) | order.fulfill   | ORD-…-0007               | status paid → fulfilled |
| Oct 16 09:10 | [admin@7phantom.gg](mailto:admin@7phantom.gg) | coupon.disable  | OLD20                    | active true → false     |
| Oct 15 16:40 | [admin@7phantom.gg](mailto:admin@7phantom.gg) | settings.update | invoice\_expiry\_minutes | 15 → 20                 |


**Admin dashboard stats:** Revenue 30d `$12,480.00`; Orders 30d `214`; Wallet GMV share `63%`; Pending fulfillment `7`; alerts: AML holds `2`, low stock `3`, payment issues `1`.
**Top products:** Valorant 1,000 VP, Steam Wallet $50, Genshin 1,980 Genesis Crystals.

#### 6.5 Mock DB Behaviour &amp; Demo Controls

- `src/lib/data/mock/fixtures.ts` menyimpan seed di atas; `db.ts` menyimpan salinan in-memory (module singleton) agar mutasi bertahan selama dev server hidup.
- Reset otomatis saat server restart/HMR; tombol **Reset demo** di `DemoControls` mengembalikan seed.
- Tidak memakai localStorage untuk data transaksi (menghindari hydration mismatch); localStorage hanya untuk preferensi UI (mis. announcement dismissed).
- Demo role switcher (Customer/Admin) mengubah sesi mock; guard `/admin` membaca role tersebut.
- Demo payment controls hanya tampil bila `USE_MOCKS=true`: set status `waiting | confirming | finished | partially_paid | expired | hold`.
- Simulasi latency 300–600ms pada mutasi agar loading state terlihat; error buatan tersedia lewat query `?demoError=1` (opsional, untuk QA).
- Seed harus deterministik (tanggal tetap seperti di atas), tanpa `Math.random()` saat render.

#### 6.6 Mock → API Mapping


| Adapter function                     | Return                 | Future endpoint                    |
| ------------------------------------ | ---------------------- | ---------------------------------- |
| `getProducts(filters)`               | `Product[]` + total    | `GET /api/products`                |
| `getCatalog(filters)`                | `ProductWithCategory[]` + total | `GET /api/products`       |
| `getProduct(slug)`                   | `Product | null`       | `GET /api/products/[slug]`         |
| `getWallet(userId)`                  | balance + transactions | `GET /api/wallet`                  |
| `getOrders(userId, filters)`         | `Order[]`              | `GET /api/orders`                  |
| `getOrder(id)`                       | `Order`                | `GET /api/orders/[id]`             |
| `createPurchaseOrder(draft)`         | `Order`                | `POST /api/orders`                 |
| `createTopupOrder(amount)`           | `Order`                | `POST /api/wallet/topup`           |
| `validateCoupon(code, subtotal)`     | `{ coupon, discount }` | `POST /api/coupons/validate`       |
| `getPayment(orderId)`                | `Payment`              | `GET /api/payments/[id]`           |
| `reverifyPayment(id)`                | `Payment`              | `POST /api/payments/[id]/reverify` |
| `adminListOrders(filters)`           | `Order[]`              | `GET /api/admin/orders`            |
| `adminUpdateProduct(id, input)`      | `Product`              | server action                      |
| `adminImportStock(productId, codes)` | `StockBatch`           | server action                      |
| `adminFulfillOrder(id, note)`        | `Order`                | server action                      |
| `adminReviewHold(id, action)`        | `Order`                | server action                      |
| `adminUpdateSettings(input)`         | `FeeConfig`            | server action                      |


#### 6.7 Asset Manifest (mock)

- Pola: `/public/mock/products/{slug}.svg` (4:3, gradient gelap + inisial/logo teks), `/public/mock/categories/{slug}.svg`, `/public/mock/og/landing.svg`.
- 6 contoh: `valorant-1000-vp.svg`, `steam-wallet-50.svg`, `elden-ring-sote.svg`, `cs2-ak-redline.svg`, `valorant-rank-boost.svg`, `nintendo-eshop-25.svg`.
- Tidak ada remote image; semua aset lokal agar build/demo deterministik. `next/image` tetap dipakai untuk optimasi.

---

### 7. Tech Stack


| Area             | Pilihan                                                       | Alasan                                                         |
| ---------------- | ------------------------------------------------------------- | -------------------------------------------------------------- |
| Framework        | **Next.js 16.4.2** (App Router, TypeScript strict, `src/`)    | Sudah terpasang; RSC + Server Actions; `cacheComponents` aktif |
| UI &amp; styling | **Tailwind CSS v4** + **shadcn/ui v4** (Base UI, `base-nova`) | Primitive konsisten, `cn` dari paket `cn`, dark token mudah    |
| Ikon             | `lucide-react`                                                | Sudah terpasang, konsisten                                     |
| Font             | **Geist Sans + Geist Mono** via `next/font`                   | Sudah dimuat di `layout.tsx`; mono untuk kode/alamat           |
| Forms            | **React Hook Form + `@hookform/resolvers`** + **Zod 4**       | Validasi kompleks (produk, kupon, settings, stok)              |
| Toast            | **sonner** (shadcn)                                           | Feedback konsisten untuk copy, simpan, gagal                   |
| QR               | **`qrcode.react`**                                            | Render QR alamat crypto client-side tanpa API                  |
| Data             | **Mock adapter** (`lib/data`) + in-memory store               | Demo penuh tanpa backend; kontrak siap diganti Supabase        |
| State            | URL `searchParams` + local state                              | Tanpa Redux/Zustand; filter shareable                          |
| Charts           | Tidak ada library                                             | Stat card + progress bar sudah cukup                           |
| Testing          | Belum dikonfigurasi; rekomendasi Playwright + axe             | PRD-MASTER belum menetapkan test suite                         |


**Catatan implementasi:**

- Ikuti `AGENTS.md`: dark-only, UI English, fee math di satu modul, jangan menambah cart/multi-currency, dan gunakan `src/proxy.ts` (bukan `middleware.ts`).
- Tambah primitive shadcn dengan `npx shadcn@latest add <name>`; jika `EALLOWSCRIPTS`, pakai workaround userconfig kosong yang tercatat di `README.md`.
- `cacheComponents` aktif: halaman yang membaca cookie/sesi (wallet, orders, pay, admin) wajib berada di dalam `<Suspense>` atau segment dinamis.
- Jangan mengimpor `lib/supabase/admin.ts` di komponen client, dan jangan pernah menaruh `SUPABASE_SECRET_KEY` di bundle.
- Semua halaman baru wajib menyertakan `loading.tsx`/skeleton yang sesuai dan empty state.

**Dependency baru yang perlu ditambahkan saat implementasi:** `react-hook-form`, `@hookform/resolvers`, `qrcode.react`, `sonner` (via shadcn), dan primitive shadcn yang dipakai.
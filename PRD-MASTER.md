# PRD-Project: E-Commerce Produk Digital Gaming (Crypto Payment)

## Requirements Document

---

### 1. Overview

- **Product Summary:** E-commerce global untuk menjual produk digital gaming (kode game, currency, item, akun) dan jasa (boosting, coaching, dll) dengan pembayaran crypto via **NOWPayments.io**. Masalah yang diselesaikan: pedagang digital global sulih menerima crypto dengan aman, dan pembeli membutuhkan instan delivery. **Value proposition unik:** sistem **Wallet** dengan fee top-up hanya **3%** vs pembelian langsung di halaman produk **5%** — insentif matematis (hemat 2%) mendorong pembeli mengisi saldo lebih dulu, sehingga checkout berikutnya instan (fee wallet saat belanja 0%), meningkatkan repeat purchase. Seluruh harga dibuka dalam **USD**.
- **Target Audience &amp; Personas:**
  - **Persona A — Retail Gamer Global (US/EU/SEA):** 16–35 tahun, punya USDT/USDC/BTC/ETH, ingin kode game diterima dalam hitungan detik, sensitif terhadap harga transparan (tahu persis berapa total yang dibayar termasuk fee), trust issue tinggi terhadap toko digital.
  - **Persona B — Admin/Owner (solo operator):** mengelola stok kode, harga, status produk, fee, dan pengiriman manual produk jasa — semua tanpa redeploy, lewat dashboard admin.
- **Goals &amp; Success Metrics:**
  - **≥60%** nilai transaksi (GMV) berjalan lewat Wallet dalam 3 bulan → insentif fee 3% vs 5% bekerja.
  - **≥95%** order berstatus `paid` otomatis ter-fulfill **&lt; 15 detik** (auto-delivery).
  - **0** insiden kehilangan/duplikasi dana akibat webhook (idempotency penuh).
  - Konversi halaman produk → order **≥ 2%**; LCP halaman produk **&lt; 2,5 detik**.
  - Admin dapat mengubah harga/stok/aktif-nonaktif/fee dalam **&lt; 1 menit** tanpa deploy.

---

### 2. Requirements

#### Functional Requirements

**FR-A — Autentikasi &amp; Akun**

- FR-A1: Registrasi/login via **Email** (magic link/OTP) dan **Discord OAuth** melalui Supabase Auth.
- FR-A2: Akun **wajib** untuk semua transaksi (wallet, order, riwayat terikat ke user).
- FR-A3: Role `admin` memberi akses dashboard admin (dikontrol via kolom role + RLS).
- FR-A4: Profil menyimpan email, discord_id/username, display name, avatar.

**FR-B — Katalog &amp; Storefront**

- FR-B1: Katalog produk dengan kategori (goods &amp; service), pencarian sederhana, dan halaman produk detail: media, deskripsi, **harga USD**, jumlah stok tampil, estimasi metode pengiriman.
- FR-B2: Halaman produk menampilkan **perbandingan total biaya secara transparan**: beli langsung (fee 5%), top-up wallet (fee 3%), bayar dari saldo (fee 0%).
- FR-B3: Produk `is_active = false` disembunyikan dari katalog dan tidak bisa dibeli; order pending yang sudah ada tetap diproses.

**FR-C — Wallet**

- FR-C1: Top-up wallet dalam USD via pembayaran crypto (fee default **3%**, ditambahkan di atas jumlah).
- FR-C2: Minimum/maximum top-up dikonfigurasi admin.
- FR-C3: Pembelian dari saldo wallet **tanpa fee tambahan** (insentif inti).
- FR-C4: Ledger mutasi wallet (top-up, pembelian, kredit kelebihan bayar, koreksi admin) dengan saldo setelah transaksi — saldo tidak boleh negatif.

**FR-D — Checkout &amp; Pembayaran**

- FR-D1: **Beli langsung** dari halaman produk: order dibuat → invoice NOWPayments → bayar crypto (fee default **5%** di atas subtotal).
- FR-D2: Harga total order **dikunci (snapshot)** saat order dibuat — perubahan harga produk berikutnya tidak mempengaruhi order pending.
- FR-D3: Kupon diskon (persen/fixed) diterapkan sebelum fee dihitung.
- FR-D4: Invoice NOWPayments dengan masa berlaku (rate lock, default **20 menit**, admin bisa ubah).
- FR-D5: Terima IPN webhook NOWPayments, **verifikasi ulang status via API NOWPayments** sebelum mempercayai payload, proses **idempoten**.
- FR-D6: **Overpayment** → selisih dikreditkan ke wallet. **Underpayment sampai expiry** → order `expired`, jumlah yang terbayar dikreditkan ke wallet (dana tidak hilang).
- FR-E7: Status order selalu tercermin dari pembayaran: `pending_payment → paid → fulfilling → fulfilled`, plus `expired / cancelled / on_hold`.

**FR-F — Fulfillment**

- FR-F1: Setiap produk punya pengaturan **metode pengiriman: `auto` (instan) atau `manual`**, diubah admin per produk.
- FR-F2: `auto`: begitu pembayaran `paid`, sistem mengalokasikan 1 stok item per unit dan menampilkan kode/key kepada pembeli di halaman order.
- FR-F3: `manual`: order masuk antrean fulfillment admin; admin menandai terkirim + catatan/lampiran.
- FR-F4: Produk `auto` yang kehabisan stok saat pembayaran → order tetap `paid`, masuk antrean manual + notifikasi admin (fallback, tidak ada order yang gagal).

**FR-G — Manajemen Stok**

- FR-G1: Admin upload batch kode/key (CSV/txt) per produk; sistem validasi (kosong/duplikat ditolak per produk).
- FR-G2: Status stok: `available → reserved → delivered`; riwayat pemakaian per order.

**FR-H — Admin**

- FR-H1: CRUD produk: nama, deskripsi, kategori, tipe (goods/service), harga USD, media, **aktif/nonaktif**, metode pengiriman.
- FR-H2: Pengelolaan stok per produk (batch upload, lihat sisa, lihat terpakai).
- FR-H3: **Pengaturan fee** `fee_topup_percent` (default 3) dan `fee_direct_percent` (default 5), invoice expiry, min/max top-up — berlaku untuk order baru saja.
- FR-H4: Order management: filter status, fulfillment manual, review `on_hold`, kredit wallet manual (refund/koreksi).
- FR-H5: Kupon: buat/nonaktifkan, limit pemakaian, periode berlaku.
- FR-H6: Log event pembayaran (payload IPN) + replay verifikasi untuk audit.

**FR-I — Anti-fraud &amp; AML**

- FR-I1: Screening alamat/txid pembayaran via NOWPayments AML/Sanctions API saat pembayaran masuk tahap `confirming`.
- FR-I2: Hasil risk tinggi → order `on_hold` untuk review admin sebelum fulfillment.

#### Non-Functional Requirements

- **Keamanan:** RLS aktif di seluruh tabel; mutasi saldo/stok hanya lewat RPC/service-role backend; API rahasia (NOWPayments API key) di env var; payload IPN tidak dipercaya tanpa verifikasi ulang; validasi input Zod di semua endpoint.
- **Ketahanan:** IPN duplikat/terlambat/tidak pernah datang → aman (idempoten + cron reverify + tombol replay admin).
- **Performa:** LCP &lt; 2,5s; pemrosesan IPN p95 &lt; 5 detik; auto-fulfill &lt; 15 detik.
- **Kompatibilitas:** Browser evergreen (Chrome/Edge/Firefox/Safari) desktop &amp; mobile responsive; QR/deep-link pembayaran crypto ramah mobile.
- **Skala/resources:** Stok kode disimpan sebagai row database (bukan file); media produk di Supabase Storage.
- **Compliance:** Screening AML wajib; tanpa data kartu/kartu kredit sama sekali; data minimal.

#### Out of Scope (Phase 1)

- Multi-currency fiat &amp; konversi kurs di UI (hanya **USD**).
- Multi-bahasa (UI **English** saja untuk pasar global; terjemahan ID menyusul).
- Cart multi-item / checkout beberapa produk sekaligus (1 order = 1 produk × qty).
- Refund otomatis (dilakukan manual oleh admin via kredit wallet).
- Marketplace multi-seller, program reseller/grosir, afiliasi.
- Langganan/recurring billing, mobile app native.
- Notifikasi email (P2), rating &amp; ulasan produk (P2).

---

### 3. Core Features


| #   | Feature                                                            | Priority |
| --- | ------------------------------------------------------------------ | -------- |
| F1  | Autentikasi Email + Discord                                        | P0       |
| F2  | Katalog &amp; Halaman Produk (USD)                                 | P0       |
| F3  | Top-up Wallet (fee 3%)                                             | P0       |
| F4  | Beli Langsung dari Halaman Produk (fee 5%)                         | P0       |
| F5  | Integrasi NOWPayments (Invoice, IPN, Rate Lock, Over/Underpayment) | P0       |
| F6  | Fulfillment Auto &amp; Manual                                      | P0       |
| F7  | Manajemen Stok Batch                                               | P0       |
| F8  | Admin: Produk, Harga, Nonaktif, Pengaturan Fee                     | P0       |
| F9  | Order History &amp; Detail Pembayaran                              | P0       |
| F10 | Kupon / Promo Diskon                                               | P0       |
| F11 | Anti-fraud &amp; AML Screening                                     | P0       |
| F12 | Replay IPN &amp; Cron Verifikasi Ulang                             | P1       |
| F13 | Notifikasi Email (order fulfilled, top-up sukses)                  | P2       |


**Mekanika Fee (sumber kebenaran tunggal):**


| Aksi                    | Basis fee                    | Default | Contoh perhitungan                                  |
| ----------------------- | ---------------------------- | ------- | --------------------------------------------------- |
| Top-up wallet           | ditambahkan di atas jumlah   | **3%**  | ingin isi $100 → bayar **$103\*\*, saldo masuk $100 |
| Beli langsung (crypto)  | ditambahkan di atas subtotal | **5%**  | produk $100 → bayar **$105\*\*                      |
| Bayar dari saldo wallet | tanpa fee tambahan           | **0%**  | produk $100 → saldo −$100                           |


*Fee bersifat konfigurabel admin (0–25%); perubahan hanya berlaku untuk order baru.*

---

**F1 — Autentikasi Email + Discord** · P0

- **User Story:** As a global buyer, I want to sign up with my email or Discord account, so that my wallet and order history are tied to a persistent identity.
- **Acceptance Criteria:**
  - Bisa daftar/login dengan email (magic link/OTP) dan dengan akun Discord OAuth.
  - Setelah login, saldo wallet dan riwayat order milik akun tersebut tampil.
  - User tanpa role `admin` mengakungi route `/admin/*` → ditolak (403).
- **Edge Cases &amp; Fallbacks:** OAuth Discord gagal/dibatalkan → kembali ke halaman login dengan pesan; akun Discord terhapus → user tetap bisa login via email (akun berbeda tidak digabung otomatis; catatan di FAQ).

**F2 — Katalog &amp; Halaman Produk** · P0

- **User Story:** As a gamer, I want to browse products with clear USD prices and see exactly what I pay including fees, so that I can decide between wallet and direct payment.
- **Acceptance Criteria:**
  - Halaman `/` dan `/products` menampilkan produk aktif per kategori + pencarian judul.
  - Halaman `/products/[slug]` menampilkan harga USD, stok tersedia, estimasi pengiriman, dan panel perbandingan: *"Beli langsung* $X+5% · Top up$*Y+3% · Saldo wallet $Y (hemat 2%)"*.
  - Produk nonaktif → 404 di storefront, tidak muncul di pencarian.
- **Edge Cases &amp; Fallbacks:** Stok 0 → tombol beli nonaktif + label "Out of stock"; media gagal dimuat → placeholder; produk jasa → tampil estimasi "manual delivery".

**F3 — Top-up Wallet (fee 3%)** · P0

- **User Story:** As a returning buyer, I want to top up my wallet with only a 3% fee, so that future checkouts are cheaper than paying directly.
- **Acceptance Criteria:**
  - User memilih nominal USD (mis. $100), sistem menampilkan total bayar ($103) **sebelum** membuat invoice.
  - Invoice NOWPayments dibuat; setelah `paid`, saldo wallet bertambah $100 dan entry ledger `topup` tercatat (amount, fee, balance_after).
  - Nominal di bawah `topup_min_usd` / di atas `topup_max_usd` → ditolak dengan pesan jelas.
- **Edge Cases &amp; Fallbacks:** Invoice expired tanpa bayar → order `expired`, saldo tidak berubah; **overpayment** → selisih dikreditkan ledger `overpayment_credit`; pembelian dilakukan dari halaman wallet saat saldo belum masuk → tunggu status `paid` (jangan double-bayar).

**F4 — Beli Langsung dari Halaman Produk (fee 5%)** · P0

- **User Story:** As a first-time buyer, I want to purchase directly on the product page with crypto, so that I can buy without pre-funding a wallet.
- **Acceptance Criteria:**
  - Klik beli → qty dipilih → ringkasan: subtotal + fee 5% = total USD → order `pending_payment` dibuat dengan harga snapshot.
  - Invoice NOWPayments dibuat untuk total; UI menampilkan alamat/QR, jumlah crypto persis, dan hitung mundur 20 menit.
  - Alternatif "Pay from wallet" muncul bila saldo cukup → order langsung `paid`/fulfilled tanpa fee tambahan.
- **Edge Cases &amp; Fallbacks:** Harga produk diubah admin saat order pending → total order tidak berubah; kupon kedaluwarsa → tolak sebelum invoice dibuat; saldo wallet tidak cukup → tombol berubah jadi "Top up first" mengarah ke flow F3.

**F5 — Integrasi NOWPayments** · P0

- **User Story:** As the platform, I must accept crypto payments safely: locked rate, strict expiry, and never lose customer funds.
- **Acceptance Criteria:**
  - Invoice dibuat via API NOWPayments dengan `price_amount` USD dan lifetime sesuai `invoice_expiry_minutes`.
  - IPN diterima di `POST /api/payments/nowpayments/ipn` → **verifikasi ulang** ke NOWPayments API (`payment status`) sebelum update status; payload mentah disimpan di `payment_events`.
  - Event status sama hanya diproses **sekali** (unique constraint payment_id + status) — webhook duplikat tidak menggandakan stok/saldo.
  - **Overpayment** → selisih (dikonversi USD) kredit wallet; **underpayment saat expiry** → order `expired` + jumlah terbayar dikreditkan wallet; **paid penuh** → order `paid`.
  - Masa berlaku habis tanpa pembayaran → order &amp; invoice `expired` otomatis.
- **Edge Cases &amp; Fallbacks:** IPN tidak pernah datang → cron verifikasi ulang setiap 60s untuk order `pending_payment` hingga expiry; IPN datang dua kali bersamaan → idempoten (advisory lock per payment); API NOWPayments down → status queue diproses ulang, tidak ada error yang memutus transaksi user; pembayaran telat melewati expiry tapi terkonfirmasi → dana masuk sebagai kredit wallet, order tetap expired.

**F6 — Fulfillment Auto &amp; Manual** · P0

- **User Story:** As an admin, I want to choose per product whether delivery is instant (auto from stock) or manual (I send it), so that services and rare items stay under my control.
- **Acceptance Criteria:**
  - Pengaturan `delivery_method` per produk: `auto` / `manual`, tersimpan juga sebagai snapshot di order.
  - `auto` + `paid` → RPC `fulfill_order_auto` berjalan atomik: alokasi 1 stok/ unit, status order `fulfilled`, kode direveal **hanya** di halaman order pemiliknya.
  - `manual` → order masuk antrian "Menunggu pengiriman"; admin menandai terkirim + catatan → `fulfilled`.
- **Edge Cases &amp; Fallbacks:** Stok habis saat pembayaran → order `paid` + `fulfilling`, masuk antrian manual + alert admin (order tidak gagal); admin menonaktifkan produk → order pending tetap difulfill; reveal kode tidak menampilkan stok penuh ke publik (hanya milik user).

**F7 — Manajemen Stok Batch** · P0

- **User Story:** As an admin, I want to bulk-upload codes per product and see what's used, so that I never track stock manually in spreadsheets.
- **Acceptance Criteria:**
  - Upload CSV/txt → divalidasi (baris kosong &amp; kode duplikat **dalam 1 produk** ditolak dengan laporan error) → semua masuk `available` + tercatat di `stock_batches` (jumlah, pengunggah, waktu).
  - Halaman stok menampilkan: total, tersedia, terpakai, riwayat pemakaian per order.
- **Edge Cases &amp; Fallbacks:** Upload gagal sebagian → tidak ada data parsial yang tersimpan (semua-atau-tidak); kode rahasia tidak pernah muncul di list admin setelah delivered tanpa konfirmasi (copy-on-reveal).

**F8 — Admin: Produk, Harga, Nonaktif, Fee** · P0

- **User Story:** As the store owner, I want to manage price, stock, product availability, and fees from one dashboard without touching code.
- **Acceptance Criteria:**
  - CRUD produk lengkap termasuk toggle **aktif/nonaktif** dan pengaturan delivery method.
  - Halaman Settings: `fee_topup_percent` (default 3), `fee_direct_percent` (default 5), `invoice_expiry_minutes` (20), min/max top-up — divalidasi (fee 0–25%, expiry 5–120 menit).
  - Perubahan fee **hanya** mempengaruhi order berikutnya; order pending mempertahankan fee saat dibuat.
  - Semua aksi admin tercatat di `audit_logs` (siapa, apa, kapan).
- **Edge Cases &amp; Fallbacks:** Fee diubah menjadi 0 → tampilan storefront ikut berubah; input tidak valid → ditolak dengan pesan field-specific; admin nonaktifkan produk yang sedang ramai dibeli → order pending tetap diproses.

**F9 — Order History &amp; Detail** · P0

- **User Story:** As a buyer, I want a full history of my orders with payment status and revealed codes, so that I can re-check my purchases anytime.
- **Acceptance Criteria:**
  - `/orders` menampilkan daftar: produk, total USD, metode bayar (wallet/crypto), status, tanggal.
  - `/orders/[id]` menampilkan rincian biaya (subtotal, fee %, fee amount, diskon kupon), status pembayaran crypto (invoice id, alamat, jumlah, status NP), dan kode yang sudah direveal.
  - Wallet menampilkan ledger lengkap dengan saldo setelah transaksi.
- **Edge Cases &amp; Fallbacks:** Order expired → tetap tampil dengan label + kredit wallet terkait; order `on_hold` → label "in review" tanpa reveal kode.

**F10 — Kupon / Promo** · P0

- **User Story:** As the store owner, I want to run discount codes (percent or fixed), so that I can run promotions without changing base prices.
- **Acceptance Criteria:**
  - Kupon `percent`/`fixed`, dengan min subtotal, limit pemakaian, periode aktif.
  - Validasi sebelum invoice dibuat; diskon diterapkan ke subtotal **sebelum** fee 5%.
  - Pemakaian limit terjadi atomik (dua checkout bersamaan tidak melebihi limit).
- **Edge Cases &amp; Fallbacks:** Kupon kedaluwarsa/habis → pesan jelas, order tetap bisa dibuat tanpa diskon; kupon tidak valid saat pembayaran wallet → ditolak konsisten.

**F11 — Anti-fraud &amp; AML Screening** · P0

- **User Story:** As the platform operator, I want to screen crypto payments against sanctions/risk lists, so that the store stays compliant.
- **Acceptance Criteria:**
  - Saat pembayaran `confirming`, alamat/txid di-screen via NOWPayments AML API; hasil disimpan (`aml_result`).
  - Risk tinggi → order `on_hold`, tidak ada reveal kode sampai admin menyetujui.
  - Screening gagal (API error) → retry 3×, tetap gagal → `on_hold` (fail-closed) + log.
- **Edge Cases &amp; Fallbacks:** API AML down saat jam sibuk → semua pembayaran masuk antrean review, diproses ulang otomatis; admin approve/reject manual dengan catatan.

**F12 — Replay IPN &amp; Cron Verifikasi** · P1

- **User Story:** As an admin, I want to replay webhook verification and have a background sweep, so that no order gets stuck on missed webhooks.
- **Acceptance Criteria:** Cron per 60s memverifikasi order `pending_payment` aktif; tombol "Reverify" per payment di admin memicu verifikasi ulang via API; hasil tercatat di `payment_events`.

**F13 — Notifikasi Email** · P2

- **User Story:** As a buyer, I want an email when my order is fulfilled or top-up completes.
- **Acceptance Criteria:** Email dikirim via provider (mis. Resend) untuk event `fulfilled` dan `wallet topup`; gagal kirim tidak memblokir transaksi.

---

### 4. User Flow

**Step-by-Step Journey (Pembeli):**

1. Buka toko → browse kategori/pencarian → buka halaman produk (harga USD + perbandingan fee tampil).
2. Pilih qty → pilih metode bayar: **(a)** beli langsung crypto (+5%), **(b)** bayar dari saldo wallet (0%), **(c)** top-up wallet dulu (+3%).
3. Belum login → daftar/login Email atau Discord → kembali ke checkout (state tidak hilang).
4. Order dibuat (harga &amp; fee dikunci) → invoice NOWPayments (kurs terkunci, 20 menit) → bayar via QR/alamat crypto.
5. IPN webhook masuk → server verifikasi ulang ke NOWPayments API → cek AML → status `paid`.
6. (c) Top-up: saldo wallet bertambah → kembali ke produk → bayar dari saldo.
7. Purchase: fulfillment `auto` → kode direveal di halaman order; atau `manual` → admin mengirim + catatan.
8. Order `fulfilled` → terlihat di riwayat; sisa saldo/kelebihan bayar tetap aman di wallet.

**Journey (Admin):** Buat produk (harga USD, delivery `auto/manual`, aktif) → upload batch stok → atur fee (3%/5%) di Settings → pantau order (antrean manual, `on_hold` AML) → fulfillment/kredit wallet manual → semua tercatat di audit log.

**Visual Flowchart:**

```mermaid
flowchart TD
    A["Browse katalog / halaman produk"] --> B["Pilih produk dan jumlah"]
    B --> L1{"Sudah login?"}
    L1 -->|"Belum"| L2["Login atau daftar: Email / Discord"]
    L2 --> C{"Pilih metode bayar"}
    L1 -->|"Sudah"| C
    C -->|"Beli langsung - fee 5%"| D["Buat order purchase, harga dikunci"]
    C -->|"Bayar dari saldo wallet - fee 0%"| W1{"Saldo cukup?"}
    C -->|"Top up wallet - fee 3%"| T1["Buat order topup"]
    W1 -->|"Ya"| FUL
    W1 -->|"Tidak"| T1
    D --> INV["Buat invoice NOWPayments - rate lock, berlaku 20 menit"]
    T1 --> INV
    INV --> PAY["Pembeli bayar dengan crypto"]
    PAY --> IPN["IPN webhook masuk dan diverifikasi ulang via API"]
    IPN --> AML{"AML screening lulus?"}
    AML -->|"Tidak"| HOLD["Order on_hold - admin review"]
    AML -->|"Ya"| PAID["Status paid"]
    HOLD --> PAID
    PAID --> PURPOSE{"Tujuan order"}
    PURPOSE -->|"Topup"| CREDIT["Saldo wallet bertambah - fee 3% tercatat"]
    CREDIT --> B
    PURPOSE -->|"Purchase"| FUL{"Metode pengiriman produk"}
    FUL -->|"Auto"| AUTO["Alokasi stok atomik - kode/key direveal"]
    FUL -->|"Manual"| MAN["Antrian manual - admin kirim produk"]
    AUTO --> DONE["Order fulfilled - tampil di riwayat"]
    MAN --> DONE
    DONE --> WAL["Sisa saldo dan kelebihan bayar tetap di wallet"]
```

---

### 5. Architecture

**System &amp; Folder Structure (Next.js App Router, `src/`):**

```
src/
├── app/
│   ├── (store)/
│   │   ├── page.tsx                      # Landing / featured
│   │   ├── products/page.tsx             # Katalog + search
│   │   ├── products/[slug]/page.tsx      # Detail produk + fee comparison
│   │   ├── wallet/page.tsx               # Saldo + top-up + ledger
│   │   ├── orders/page.tsx               # Riwayat
│   │   └── orders/[id]/page.tsx          # Detail + reveal kode
│   ├── (auth)/login/page.tsx             # Email + Discord
│   ├── admin/
│   │   ├── page.tsx                      # Dashboard
│   │   ├── products/ ...                 # CRUD + stok batch
│   │   ├── orders/ ...                   # Fulfillment + on_hold review
│   │   ├── coupons/page.tsx
│   │   └── settings/page.tsx             # Fee 3%/5%, expiry, min/max
│   ├── api/
│   │   ├── payments/nowpayments/ipn/route.ts   # IPN receiver (idempoten)
│   │   ├── payments/[id]/reverify/route.ts     # Verifikasi ulang
│   │   └── cron/verify-payments/route.ts       # Sweep expiry + reverify
│   ├── layout.tsx, globals.css
├── components/                            # ui/, store/, wallet/, admin/
├── lib/
│   ├── supabase/                          # client.ts, server.ts, admin.ts
│   ├── nowpayments/                       # client.ts, ipn.ts, aml.ts
│   ├── fees.ts                            # kalkulasi fee 3%/5% (murni)
│   ├── orders.ts, wallet.ts, stock.ts, coupons.ts
│   └── validation/                        # skema Zod per domain
├── actions/                               # Server Actions (admin & checkout)
└── middleware.ts                          # Refresh sesi + guard /admin
supabase/
├── migrations/                            # Skema + RLS (supabase CLI)
└── seed.sql
```

**Architecture Diagram:**

```mermaid
flowchart TD
    U["Buyer global - crypto native"] --> FE["Next.js App - App Router, RSC + Server Actions"]
    AD["Admin"] --> FE
    FE --> AUTH["Supabase Auth - Email + Discord OAuth"]
    FE --> DB[("Supabase Postgres - RLS")]
    FE -->|Buat invoice| NP["NOWPayments API - Invoice"]
    FE -->|Screening| AMLAPI["NOWPayments AML API"]
    NP -->|IPN webhook| WH["POST /api/payments/nowpayments/ipn"]
    WH --> VERIFY["Verifikasi ulang status via API - idempoten"]
    VERIFY --> DB
    DB -->|"trigger status paid"| RPC["RPC fulfill_order_auto - alokasi stok atomik"]
    RPC --> REVEAL["Reveal kode di halaman order"]
    MANQ["Antrean manual fulfillment admin"] --> DB
    CRON["Vercel Cron - verify + expiry sweep per 60s"] --> DB
    SET["Settings: fee 3% / 5% / expiry"] --> DB
```

**Core Modules / Endpoints:**


| Route / Modul                        | Method | Tipe          | Deskripsi                                                                                |
| ------------------------------------ | ------ | ------------- | ---------------------------------------------------------------------------------------- |
| `POST /api/payments/nowpayments/ipn` | POST   | Route Handler | Terima IPN, verifikasi ulang, proses idempoten, simpan `payment_events`                  |
| `POST /api/payments/[id]/reverify`   | POST   | Route Handler | Verifikasi ulang manual (admin/replay)                                                   |
| `GET /api/cron/verify-payments`      | GET    | Cron (Vercel) | Sweep: reverify `pending_payment`, expire invoice lewat waktu                            |
| `POST /api/orders`                   | POST   | Route Handler | Buat order beli langsung (fee 5%) → invoice NP                                           |
| `POST /api/wallet/topup`             | POST   | Route Handler | Buat order top-up (fee 3%) → invoice NP                                                  |
| `POST /api/coupons/validate`         | POST   | Route Handler | Cek kupon sebelum invoice                                                                |
| `actions/admin/*`                    | —      | Server Action | CRUD produk, upload stok, ubah fee, fulfillment manual, review AML                       |
| `lib/fees.ts`                        | —      | Modul murni   | `calcTopupTotal`, `calcDirectTotal`, `applyCoupon` — satu-satunya sumber perhitungan fee |
| `fulfill_order_auto(order_id)`       | RPC    | Fungsi DB     | Alokasi stok atomik + set status `fulfilled` (security definer)                          |


---

### 6. Database Schema

```mermaid
erDiagram
    profiles ||--o{ orders : places
    profiles ||--o| wallets : owns
    profiles ||--o{ wallet_transactions : receives
    profiles ||--o{ stock_batches : imports
    profiles ||--o{ audit_logs : performs
    categories ||--o{ products : contains
    products ||--o{ orders : referenced_by
    products ||--o{ stock_batches : groups
    products ||--o{ stock_items : contains
    orders ||--o| payments : pays
    orders ||--o{ stock_items : fulfills
    orders ||--o{ wallet_transactions : generates
    orders }o--|| coupons : uses
    payments ||--o{ payment_events : logs
```

**Tabel &amp; Field** (PostgreSQL, semua ID `UUID DEFAULT gen_random_uuid()`, waktu `TIMESTAMPTZ`):

**`profiles`** — identitas (1:1 `auth.users`)


| Field             | Type        | Constraint                                                 |
| ----------------- | ----------- | ---------------------------------------------------------- |
| id                | UUID        | PK, FK → auth.users(id)                                    |
| email             | TEXT        | NOT NULL                                                   |
| discord\_id       | TEXT        | UNIQUE NULL                                                |
| discord\_username | TEXT        | NULL                                                       |
| display\_name     | TEXT        |                                                            |
| avatar\_url       | TEXT        |                                                            |
| role              | TEXT        | NOT NULL DEFAULT 'customer', CHECK IN ('customer','admin') |
| created\_at       | TIMESTAMPTZ | DEFAULT now()                                              |


**`wallets`** — saldo


| Field       | Type          | Constraint                                  |
| ----------- | ------------- | ------------------------------------------- |
| user\_id    | UUID          | PK, FK → profiles(id)                       |
| balance     | NUMERIC(18,2) | NOT NULL DEFAULT 0, CHECK (balance &gt;= 0) |
| updated\_at | TIMESTAMPTZ   |                                             |


**`wallet_transactions`** — ledger immutabel


| Field          | Type          | Constraint                                                                |
| -------------- | ------------- | ------------------------------------------------------------------------- |
| id             | UUID          | PK                                                                        |
| user\_id       | UUID          | FK → profiles(id)                                                         |
| order\_id      | UUID          | FK → orders(id), NULL                                                     |
| type           | TEXT          | CHECK IN ('topup','purchase','refund','overpayment\_credit','adjustment') |
| amount         | NUMERIC(18,2) | NOT NULL (positif = masuk)                                                |
| fee\_amount    | NUMERIC(18,2) | DEFAULT 0                                                                 |
| balance\_after | NUMERIC(18,2) | NOT NULL                                                                  |
| note           | TEXT          |                                                                           |
| created\_at    | TIMESTAMPTZ   | DEFAULT now()                                                             |


**`categories`** — `id` PK, `slug` UNIQUE, `name`, `sort_order INT`

**`products`**


| Field                     | Type          | Constraint                                |
| ------------------------- | ------------- | ----------------------------------------- |
| id                        | UUID          | PK                                        |
| slug                      | TEXT          | UNIQUE NOT NULL                           |
| name / description        | TEXT          | NOT NULL                                  |
| category\_id              | UUID          | FK → categories(id)                       |
| product\_type             | TEXT          | CHECK IN ('goods','service')              |
| price\_usd                | NUMERIC(12,2) | CHECK (price\_usd &gt;= 0)                |
| is\_active                | BOOLEAN       | DEFAULT true                              |
| delivery\_method          | TEXT          | CHECK IN ('auto','manual') DEFAULT 'auto' |
| media\_urls               | JSONB         | DEFAULT '\[\]'                            |
| show\_stock               | BOOLEAN       | DEFAULT true                              |
| created\_at / updated\_at | TIMESTAMPTZ   |                                           |


**`orders`** — 1 order = 1 produk × qty; juga dipakai untuk tujuan top-up


| Field             | Type          | Constraint                                                                                     |
| ----------------- | ------------- | ---------------------------------------------------------------------------------------------- |
| id                | UUID          | PK                                                                                             |
| order\_number     | TEXT          | UNIQUE (format ORD-YYYYMMDD-XXXX)                                                              |
| user\_id          | UUID          | FK → profiles(id)                                                                              |
| product\_id       | UUID          | FK → products(id), NULL hanya bila purpose='topup'                                             |
| purpose           | TEXT          | CHECK IN ('purchase','wallet\_topup')                                                          |
| quantity          | INT           | CHECK (quantity &gt; 0), DEFAULT 1                                                             |
| unit\_price\_usd  | NUMERIC(12,2) | snapshot harga saat order                                                                      |
| coupon\_id        | UUID          | FK → coupons(id), NULL                                                                         |
| discount\_amount  | NUMERIC(12,2) | DEFAULT 0                                                                                      |
| subtotal          | NUMERIC(12,2) | unit\_price × qty − discount                                                                   |
| fee\_percent      | NUMERIC(5,2)  | snapshot fee saat order (3 atau 5 atau hasil setting admin)                                    |
| fee\_amount       | NUMERIC(12,2) |                                                                                                |
| total\_usd        | NUMERIC(12,2) | subtotal + fee\_amount                                                                         |
| payment\_method   | TEXT          | CHECK IN ('crypto','wallet\_balance')                                                          |
| status            | TEXT          | CHECK IN ('pending\_payment','paid','fulfilling','fulfilled','expired','cancelled','on\_hold') |
| delivery\_method  | TEXT          | snapshot: 'auto'/'manual'                                                                      |
| fulfillment\_note | TEXT          |                                                                                                |
| fulfilled\_at     | TIMESTAMPTZ   |                                                                                                |
| expires\_at       | TIMESTAMPTZ   | order pending\_payment                                                                         |
| created\_at       | TIMESTAMPTZ   |                                                                                                |


**`payments`** — 1:1 order untuk jalur crypto


| Field                        | Type          | Constraint                                                                                                     |
| ---------------------------- | ------------- | -------------------------------------------------------------------------------------------------------------- |
| id                           | UUID          | PK                                                                                                             |
| order\_id                    | UUID          | FK → orders(id)                                                                                                |
| provider                     | TEXT          | DEFAULT 'nowpayments'                                                                                          |
| invoice\_id                  | TEXT          | INDEX                                                                                                          |
| np\_payment\_id              | TEXT          | UNIQUE NULL                                                                                                    |
| pay\_address / pay\_currency | TEXT          |                                                                                                                |
| price\_amount\_usd           | NUMERIC(12,2) |                                                                                                                |
| expected\_amount             | NUMERIC(18,8) | jumlah crypto yang harus dibayar                                                                               |
| actually\_amount             | NUMERIC(18,8) |                                                                                                                |
| status                       | TEXT          | CHECK IN ('created','waiting','confirming','confirmed','finished','partially\_paid','expired','failed','hold') |
| aml\_checked                 | BOOLEAN       | DEFAULT false                                                                                                  |
| aml\_result                  | JSONB         |                                                                                                                |
| expires\_at / paid\_at       | TIMESTAMPTZ   |                                                                                                                |
| last\_payload                | JSONB         | IPN terakhir                                                                                                   |
| created\_at / updated\_at    | TIMESTAMPTZ   |                                                                                                                |


**`payment_events`** — log IPN untuk idempotency &amp; audit


| Field         | Type        | Constraint                                          |
| ------------- | ----------- | --------------------------------------------------- |
| id            | UUID        | PK                                                  |
| payment\_id   | UUID        | FK → payments(id)                                   |
| event\_status | TEXT        | UNIQUE bersama payment\_id (event sama diproses 1×) |
| payload       | JSONB       | mentah                                              |
| verified      | BOOLEAN     | hasil verifikasi ulang via API                      |
| processed\_at | TIMESTAMPTZ |                                                     |
| created\_at   | TIMESTAMPTZ |                                                     |


**`stock_batches`** — `id` PK, `product_id` FK, `filename`, `total_count INT`, `imported_by` FK profiles, `created_at`

**`stock_items`**


| Field         | Type        | Constraint                                                        |
| ------------- | ----------- | ----------------------------------------------------------------- |
| id            | UUID        | PK                                                                |
| product\_id   | UUID        | FK → products(id)                                                 |
| batch\_id     | UUID        | FK → stock\_batches(id)                                           |
| content       | TEXT        | kode/key (rahasia)                                                |
| status        | TEXT        | CHECK IN ('available','reserved','delivered') DEFAULT 'available' |
| order\_id     | UUID        | FK → orders(id), NULL                                             |
| delivered\_at | TIMESTAMPTZ |                                                                   |
| created\_at   | TIMESTAMPTZ |                                                                   |


**`coupons`** — `id` PK, `code` TEXT UNIQUE (uppercase), `discount_type` CHECK IN ('percent','fixed'), `discount_value NUMERIC(12,2)`, `min_subtotal NUMERIC(12,2) DEFAULT 0`, `usage_limit INT NULL`, `used_count INT DEFAULT 0`, `starts_at`, `expires_at`, `is_active BOOLEAN`

**`settings`** — key/value konfigurasi admin: `key TEXT PK`, `value JSONB`, `updated_by FK`, `updated_at`


| Key                      | Default |
| ------------------------ | ------- |
| fee\_topup\_percent      | 3       |
| fee\_direct\_percent     | 5       |
| invoice\_expiry\_minutes | 20      |
| topup\_min\_usd          | 1       |
| topup\_max\_usd          | 5000    |
| aml\_hold\_enabled       | true    |


**`audit_logs`** (P1) — `id` PK, `actor_id` FK profiles, `action TEXT`, `entity TEXT`, `entity_id UUID`, `changes JSONB`, `created_at`

**Index wajib:** `orders(user_id, created_at DESC)`, `orders(status)`, `orders(expires_at) WHERE status='pending_payment'`, `stock_items(product_id, status)`, `payments(invoice_id)`, `payments(np_payment_id)`, `payment_events(payment_id)`, `wallet_transactions(user_id, created_at DESC)`, `products(is_active)`.

**RLS (ringkas):**

- `profiles/wallets/wallet_transactions/orders`: SELECT hanya baris milik sendiri; INSERT/UPDATE lewat server (service role) atau RPC — **tidak ada** update saldo dari client.
- `stock_items`: tidak ada SELECT client; reveal hanya via RPC `fulfill_order_auto` / endpoint order-ownership.
- `products/categories/coupons`: SELECT publik hanya `is_active` (kupon: validasi via endpoint server).
- `payment_events/payments/settings/audit_logs`: admin only.
- Mutasi stok &amp; saldo berjalan dalam **transaksi DB atomik** dengan advisory lock per payment/order.

---

### 7. Tech Stack


| Area                 | Pilihan                                                                                            | Alasan                                                                                             |
| -------------------- | -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Frontend &amp; Logic | **Next.js 16 (App Router, TypeScript,** `src/`**)** + React Server Components &amp; Server Actions | Requirement eksplisit; RSC menekan biaya render katalog; Server Actions menyederhanakan form admin |
| UI                   | Tailwind CSS + shadcn/ui                                                                           | Cepat, konsisten, tanpa lock-in                                                                    |
| Backend/Data         | **Supabase (PostgreSQL)** — Auth, DB, RLS, Storage, migrations via Supabase CLI                    | Requirement eksplisit; Auth bawaan Discord OAuth + Email; RLS sebagai lapisan keamanan utama       |
| Auth                 | Supabase Auth: Email (magic link/OTP) + **Discord OAuth**                                          | Kombinasi yang diminta; Discord provider bawaan Supabase                                           |
| Payment              | **NOWPayments.io**: Invoice API, IPN webhook, AML/Sanctions API                                    | Requirement eksplisit; mendukung multi-crypto + auto-konversi ke USD                               |
| Validation           | Zod                                                                                                | Skema validasi terpusat (checkout, admin, webhook)                                                 |
| Scheduling           | Vercel Cron (fallback: `pg_cron`)                                                                  | Sweep expiry/reverify tanpa infra tambahan                                                         |
| Deployment           | Vercel (region sinkron dengan region Supabase)                                                     | Zero-config untuk App Router; webhook IPN wajib HTTPS publik                                       |
| Email (P2)           | Resend                                                                                             | Integrasi termudah, opsional di Phase 1                                                            |


**Catatan implementasi wajib:** sebelum coding, cek dokumentasi terbaru NOWPayments untuk (a) metode verifikasi signature/pembatasan IPN terbaru — prinsipnya tetap **verifikasi ulang status payment via API sebelum mempercayai payload**, dan (b) lifetime invoice &amp; daftar mata uang yang didukung, lalu sesuaikan dengan `invoice_expiry_minutes`.
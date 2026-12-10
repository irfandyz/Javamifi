# Arsitektur Awal, Panduan Desain Anti-Slop & AI Rules — JavaMifi Connect

Dokumen ini menjadi panduan teknis utama (_Single Source of Truth_) untuk membangun aplikasi **JavaMifi Connect** (Travel eSIM, Pocket WiFi & JavaSIM Booking Portal + Admin CMS) menggunakan stack aktual repositori **Laravel 13 React Starter Kit + Inertia.js v3 + Tailwind CSS v4 + PostgreSQL**.

---

## 1. Arsitektur Sistem (Modern Monolith + REST API Layer)

Aplikasi dibangun dengan pendekatan **Modern Monolith** untuk kecepatan pengembangan dan keamanan autentikasi CMS, namun tetap menyediakan **REST API Layer (`/api/v1/*`)** yang terpisah secara tegas untuk kebutuhan checkout, _live polling_, dan komunikasi _webhook_ mesin-ke-mesin.

### Tech Stack Utama

- **Backend & Routing:** Laravel 13 (PHP 8.3/8.4), Laravel Fortify (autentikasi Admin CMS), Laravel Wayfinder
- **Frontend:** React 19 + TypeScript + Inertia.js v3 + Tailwind CSS v4 + Lucide React
- **Database:** **PostgreSQL** (dengan Migrasi & Seeder lengkap; **dilarang** menggunakan Firebase)
- **Payment Gateway:** **Midtrans Snap (Sandbox)**
- **Automation Engine:** **n8n** (Self-hosted via Docker / `npx n8n`)
- **External API:** ExchangeRate API (`open.er-api.com` / `frankfurter.app`) dengan cache 1 jam + fallback statis untuk konversi kurs _real-time_ (IDR / USD / JPY)

### Struktur Direktori Wajib

```text
javamifi-portal/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Web/                  # Inertia Controllers (Storefront & Admin CMS)
│   │   │   └── Api/                  # JSON REST API (Checkout, Status, Webhooks)
│   │   └── Requests/                 # FormRequest untuk seluruh validasi input
│   ├── Services/                     # Business Logic & External Integrations
│   │   ├── OrderPricingService.php   # Kalkulasi durasi, subtotal, deposit flat pocket_wifi & total
│   │   ├── CurrencyService.php       # Integrasi API Eksternal + Caching 1 jam + Fallback statis
│   │   ├── PaymentGatewayService.php # Pembuatan transaksi Midtrans Snap & verifikasi signature
│   │   └── N8nAutomationService.php  # Dispatcher Webhook ke n8n + Logging
│   ├── Events/ & Listeners/          # Event-driven (OrderPaid -> TriggerN8n)
│   └── Models/                       # User, Product, Order, AutomationLog
├── bootstrap/
│   └── app.php                       # Wajib mendaftarkan routes/api.php pada withRouting()
├── resources/js/
│   ├── components/                   # Komponen UI reusable (lowercase sesuai starter kit)
│   ├── layouts/                      # GuestLayout (Storefront) & AdminLayout (CMS)
│   └── pages/                        # storefront/ & admin/ (lowercase sesuai starter kit)
├── routes/
│   ├── web.php                       # Route Inertia (Storefront & Admin CMS)
│   └── api.php                       # Route REST API & Webhook (Stateless, bebas CSRF)
├── n8n-workflows/
│   └── order-fulfillment.json        # File export workflow n8n siap import
└── README.md
```

> **Catatan Konvensi Starter Kit:**
>
> - Seluruh folder frontend pada Laravel 13 React Starter Kit menggunakan format **lowercase** (`resources/js/components/`, `resources/js/layouts/`, `resources/js/pages/`). **Dilarang** membuat folder duplikat berformat PascalCase agar tidak menimbulkan konflik import maupun perbedaan perilaku di Linux/Windows.
> - Karena `bootstrap/app.php` bawaan starter kit belum mendaftarkan route API, `routes/api.php` **wajib** didaftarkan secara eksplisit di `bootstrap/app.php` (`api: __DIR__.'/../routes/api.php'`).

### Skema Database PostgreSQL (Minimum 4 Tabel)

Skema kalkulasi harga yang dikunci oleh `OrderPricingService`:

- **`esim`:** Beli putus per paket (`subtotal_idr = price_per_day_idr`, `deposit_idr = 0`, `total_idr = subtotal_idr`; atau harian bila `pricing_mode = daily`).
- **`pocket_wifi`:** `subtotal_idr = price_per_day_idr × duration_days`, `deposit_idr = 500000` (deposit flat _refundable_), `total_idr = subtotal_idr + 500000`.
- **`javasim`:** Beli putus per paket (`subtotal_idr = price_per_day_idr`, `deposit_idr = 0`, `total_idr = subtotal_idr`), dengan pengiriman fisik (`airport_pickup` / `home_delivery`).

1. **Tabel `users`** (memperluas tabel `users` bawaan Laravel/Fortify):
    - Tambahkan kolom `is_admin` (`boolean`, default `false`).
2. **Tabel `products`:**
    - `id` (primary key)
    - `name` (`string`)
    - `slug` (`string`, unique)
    - `type` (`string`: `esim` | `pocket_wifi` | `javasim`)
    - `country` (`string`)
    - `region_scope` (`string`: `single` | `regional` | `global`)
    - `quota_label` (`string`)
    - `price_per_day_idr` (`unsignedBigInteger` / `integer`)
    - `deposit_idr` (`unsignedBigInteger` / `integer`; `0` untuk `esim` dan `javasim`, `500000` untuk `pocket_wifi`)
    - `description` (`text`)
    - `specs` (`jsonb`, nullable)
    - `is_active` (`boolean`, default `true`)
    - `timestamps` (`created_at`, `updated_at`)
3. **Tabel `orders`:**
    - `id` (primary key)
    - `order_code` (`string`, unique, format acak `JM-YYYYMMDD-XXXXXX`)
    - `product_id` (foreign key ke `products.id`)
    - `product_type` (`string`: `esim` | `pocket_wifi` | `javasim`)
    - `customer_name` (`string`)
    - `customer_email` (`string`)
    - `customer_whatsapp` (`string`)
    - `departure_date` (`date`)
    - `duration_days` (`unsignedSmallInteger`)
    - `delivery_method` (`string`: `digital` | `airport_pickup` | `home_delivery`)
    - `delivery_address` (`text`, nullable)
    - `currency_code` (`string`, default `'IDR'`)
    - `exchange_rate` (`decimal`)
    - `subtotal_idr` (`unsignedBigInteger` / `integer`)
    - `deposit_idr` (`unsignedBigInteger` / `integer`)
    - `total_idr` (`unsignedBigInteger` / `integer`)
    - `payment_status` (`string`: `PENDING` | `PAID` | `EXPIRED` | `FAILED`)
    - `fulfillment_status` (`string`: `WAITING` | `PROCESSING` | `FULFILLED` | `FAILED`)
    - `fulfillment_code` (`string`, nullable)
    - `snap_token` (`string`, nullable)
    - `midtrans_transaction_id` (`string`, nullable)
    - `paid_at` (`timestamp`, nullable)
    - `timestamps` (`created_at`, `updated_at`)
4. **Tabel `automation_logs`:**
    - `id` (primary key)
    - `order_id` (foreign key ke `orders.id`, nullable)
    - `direction` (`string`: `outbound_n8n` | `inbound_callback` | `inbound_midtrans`)
    - `endpoint` (`string`)
    - `payload` (`jsonb`)
    - `response_status` (`smallInteger`, nullable)
    - `response_body` (`text`, nullable)
    - `status` (`string`: `success` | `failed`)
    - `error_message` (`text`, nullable)
    - `timestamps` (`created_at`, `updated_at`)

---

## 2. Alur Integrasi Wajib (API, Payment, n8n & Keamanan)

### A. API Connection (Eksternal & Internal)

1. **API Eksternal (`CurrencyService`):** Mengambil kurs mata uang terkini dari API publik (`open.er-api.com` / `frankfurter.app`), menyimpannya di cache Laravel (`Cache::remember` selama 1 jam), dan menyediakan _fallback rate_ statis jika API publik sedang tidak dapat dijangkau.
2. **API Internal (`routes/api.php`):**
    - `POST /api/v1/checkout` — Membuat pesanan baru (kalkulasi harga & deposit melalui `OrderPricingService`) dan mengembalikan `order_code` serta `snap_token`.
    - `GET /api/v1/orders/{code}/status` — Endpoint ringan untuk _auto-polling_ status pesanan di halaman tracking React. **Privasi Tracking:** hanya mengembalikan data publik/non-sensitif (`order_code`, `payment_status`, `fulfillment_status`, ringkasan produk & durasi, serta `fulfillment_code` **hanya** saat status sudah `PAID`/`FULFILLED`), tanpa mengekspos `customer_email`, `customer_whatsapp`, atau `delivery_address` mentah.
    - `POST /api/v1/webhooks/midtrans` — Menerima notifikasi pembayaran dari Midtrans Snap.
    - `POST /api/v1/webhooks/n8n-callback` — Menerima pembaruan status pemenuhan pesanan dari n8n.

### B. Payment Gateway (Midtrans Snap Server-to-Server Verification)

- Frontend hanya bertugas membuka popup pembayaran (`window.snap.pay(snapToken)`).
- Perubahan status `payment_status` menjadi `PAID` **wajib** dilakukan melalui endpoint `POST /api/v1/webhooks/midtrans` di Laravel setelah memverifikasi `signature_key`.
- **Idempotency:** Jika webhook mengirim notifikasi ulang untuk order yang sudah berstatus `PAID`, sistem wajib mengabaikannya agar tidak memicu duplikasi proses di n8n.

### C. Automation Tools (n8n) & Keamanan Callback

Saat status pembayaran terverifikasi `PAID`, Laravel memicu event `OrderPaid` dan mengirim payload JSON ke **n8n Webhook Trigger**. Setiap pengiriman dan penerimaan webhook dicatat di tabel `automation_logs`.

- **Keamanan Inbound Callback (`POST /api/v1/webhooks/n8n-callback`):** Wajib memverifikasi header `X-N8N-Webhook-Secret` menggunakan `hash_equals()` terhadap `config('services.n8n.callback_secret')`. Request tanpa secret yang cocok wajib ditolak (`401`/`403`).
- **Payload Outbound Wajib ke n8n:** Wajib menyertakan `tracking_url` (`{APP_URL}/orders/{order_code}`) bersama `order_code`, `product_type`, `customer_name`, `customer_email`, `customer_whatsapp`, dan `delivery_method` agar tautan pelacakan dapat disisipkan langsung pada email pelanggan.

**Alur Workflow n8n (`order-fulfillment.json`):**

1. **Webhook Node:** Menerima payload (`order_code`, `product_type`, `customer_name`, `customer_email`, `customer_whatsapp`, `delivery_method`, `tracking_url`).
2. **IF Node (Percabangan Tipe Produk):**
    - **Cabang `esim`:**
        - _Code Node:_ Generate string kode aktivasi eSIM (misal format LPA: `LPA:1$rsp.javamifi.com$ACT-XXXX`).
        - _Email / Notification Node:_ Kirim E-Voucher, panduan aktivasi instan, dan `tracking_url` ke email pelanggan.
    - **Cabang `pocket_wifi` & `javasim` (Logistik Fisik):**
        - _Code Node:_ Generate kode booking pengambilan bandara (_Airport Pickup Code_ `JM-CGK-XXXXXX`) atau nomor resi kurir (`JM-AWB-XXXXXX`).
        - _Notification Node:_ Kirim notifikasi & email konfirmasi beserta `tracking_url` secara dinamis berdasarkan `product_type` (`pocket_wifi` menyebut penyiapan modem & pengembalian deposit Rp 500.000, sedangkan `javasim` menyebut kartu fisik prabayar **JavaSIM (Physical SIM)** tanpa menyebut modem maupun deposit).
3. **HTTP Request Node (Callback ke Laravel):**
    - Menembak `POST /api/v1/webhooks/n8n-callback` dengan header `X-N8N-Webhook-Secret` serta payload `order_code`, `fulfillment_code`, dan status `FULFILLED` agar status di CMS dan halaman tracking pelanggan langsung berubah.

### D. Autentikasi & Model Akses

- **Admin CMS (`/admin/*`):** Menggunakan autentikasi **Laravel Fortify** bawaan starter kit + middleware pengecekan `is_admin`. Fitur **registrasi publik wajib dinonaktifkan** pada konfigurasi Fortify agar tidak ada pengguna umum yang dapat mendaftar sebagai admin.
- **Storefront & Tracking Pelanggan:** Menggunakan **Guest Checkout** (tanpa login/registrasi) dengan halaman publik `/track` (_Lacak Pesanan_) dan `/orders/{order_code}` (_auto-polling_ status pesanan).

---

## 3. Panduan Desain "Anti-Slop" (UI/UX Guidelines)

Untuk menghindari tampilan generik khas AI (_AI Slop_) dan menghasilkan antarmuka yang terlihat seperti produk _travel-tech_ sungguhan, terapkan aturan desain berikut:

### Prinsip Anti-Slop

- **Hindari Palet Klise AI:** Dilarang menggunakan gradasi ungu/indigo-biru generik (`bg-gradient-to-r from-indigo-500 to-purple-600`) atau efek _glassmorphism_ berlebihan yang tidak fungsional.
- **Gunakan Palet Brand yang Tegas:** Gunakan latar belakang bersih (`#FFFFFF` dan `#F8FAFC`), teks kontras tinggi (`#0F172A`), warna aksen utama yang profesional (misal: _Travel Blue_ `#0284C7` atau _Deep Navy_ `#0F172A`), dan aksen status semantik yang jelas (Hijau untuk `PAID/FULFILLED`, Kuning untuk `PENDING`, Merah untuk `EXPIRED/FAILED`).
- **Tipografi & Hierarki Jelas:** Gunakan font sans-serif modern yang tajam (seperti **Plus Jakarta Sans** atau **Inter**). Gunakan `tabular-nums` untuk semua angka harga, kurs, dan statistik dashboard agar sejajar rapi.
- **Tanpa Emoji Berlebihan:** Jangan menaruh emoji di setiap judul bagian, tombol, atau label navigasi. Gunakan ikon vektor yang konsisten (**Lucide React**) dengan ukuran seragam (`w-4 h-4` atau `w-5 h-5`).
- **Layout Berbasis Fungsi, Bukan Hiasan:**
    - **Storefront:** Fokus pada kemudahan memilih negara, membandingkan eSIM vs Pocket WiFi, dan melihat total harga secara transparan.
    - **Admin CMS:** Fokus pada kepadatan informasi yang nyaman dibaca (_clean data tables_, filter cepat, badge status jelas, dan modal/drawer yang responsif).
- **Setup / Referensi Anti-Slop di Workspace:** Jika menggunakan _design skill_ atau _ruleset_ eksternal seperti `antislop` / `frontend-design` di Antigravity, pastikan aturan tersebut diaktifkan sebelum melakukan _generate_ komponen React agar setiap halaman konsisten dari awal hingga akhir.

---

## 4. AI Rules (Aturan Kerja untuk Antigravity)

Salin atau referensikan aturan berikut ke dalam _workspace rules_ Antigravity agar kode yang dihasilkan tetap bersih, modular, dan sesuai kriteria penilaian:

1. **Architecture First (Thin Controller, Fat Service):**
    - Dilarang menaruh logika bisnis, panggilan HTTP eksternal, atau perhitungan harga rumit di dalam Controller. Seluruh logika tersebut wajib berada di dalam `app/Services/`.
2. **Validasi Ketat:**
    - Setiap endpoint `POST`, `PUT`, atau `PATCH` wajib menggunakan Laravel `FormRequest` terpisah, bukan `$request->validate()` langsung di Controller.
3. **Pemisahan Web vs API:**
    - Route Inertia (`routes/web.php`) hanya mengembalikan `Inertia::render(...)` atau redirect.
    - Route API (`routes/api.php`) hanya mengembalikan JSON terstandarisasi (`{ "status": "success", "data": ... }`).
4. **Keamanan & Best Practices:**
    - Jangan pernah melakukan _hardcode_ API Key, Secret Key, atau URL Webhook di dalam kode. Wajib menggunakan `.env` dan `config/services.php`.
    - Wajib melindungi seluruh route `/admin/*` dengan autentikasi Laravel Fortify dan middleware pengecekan `is_admin`, serta menonaktifkan registrasi publik.
5. **Kualitas Frontend (React + TypeScript):**
    - Pisahkan komponen UI yang dapat digunakan ulang (seperti `StatusBadge`, `ProductCard`, `CurrencySwitcher`) ke dalam `resources/js/components/`.
    - Wajib menangani _loading state_, _empty state_, dan _error state_ pada setiap form dan pemanggilan API.
6. **Siap Demo (Zero-Friction Setup):**
    - Wajib menyertakan `DatabaseSeeder` yang langsung membuat 1 akun Admin CMS (`is_admin = true`) dan produk autentik JavaMifi (kombinasi `esim`, `pocket_wifi`, dan `javasim`).
    - Setiap perubahan pada skema database, environment variable, atau workflow n8n wajib didokumentasikan di `README.md`.

# JavaMifi Connect

**JavaMifi Connect** adalah aplikasi web *booking* konektivitas perjalanan internasional (**Pocket WiFi 4G/5G**, **Java eSIM**, dan **JavaSIM**) yang terdiri dari **Storefront (Guest Checkout)**, **Real-Time Order Tracking**, **Editorial CMS (What's New)**, **Admin CMS**, integrasi pembayaran **DOKU Checkout (Sandbox)**, serta otomatisasi *fulfillment* berbasis **n8n**.

---

## Arsitektur Singkat

Aplikasi dibangun dengan pendekatan **Modern Monolith + Stateless REST API (`/api/v1/*`)** mengikuti pola *Thin Controller, Fat Service*:

- **Backend:** Laravel 13 (PHP 8.3+ / 8.4), Laravel Fortify (autentikasi Admin CMS), Laravel Wayfinder
- **Frontend:** Inertia.js v3, React 19, TypeScript, Tailwind CSS v4, Lucide React
- **Database:** PostgreSQL (`jsonb` untuk spesifikasi produk & log otomatisasi)
- **Payment Gateway:** DOKU Checkout API v1 (Sandbox) dengan verifikasi *server-to-server* HMAC-SHA256 & *idempotency* (`lockForUpdate()`)
- **Automation Engine:** n8n (`n8n-workflows/order-fulfillment.json`) dengan callback terverifikasi (`X-N8N-Webhook-Secret`)

```text
app/
├── Events/ & Listeners/         # OrderPaid -> TriggerN8nFulfillment
├── Http/
│   ├── Controllers/Web/         # StorefrontController & Admin CMS (Dashboard, Product, Order, Article, AutomationLog)
│   ├── Controllers/Api/         # Checkout, OrderStatus, DokuWebhook, N8nCallback
│   ├── Middleware/              # EnsureUserIsAdmin (proteksi role is_admin = true)
│   └── Requests/                # FormRequest validasi input
├── Models/                      # User, Product, Order, Article, AutomationLog
└── Services/
    ├── OrderPricingService.php  # Kalkulasi harga, durasi & deposit flat Pocket WiFi (Rp 500.000)
    ├── PaymentGatewayService.php# Pembuatan sesi DOKU Checkout & verifikasi signature HMAC-SHA256
    ├── N8nAutomationService.php # Pengiriman webhook outbound n8n & pencatatan audit trail
    └── StorefrontCacheService.php # Caching katalog produk & artikel (1 jam) + auto-invalidation
```

---

## Fitur Utama

### Storefront (Guest Checkout)
- **Beranda & Katalog Produk (`/`, `/pocket-wifi`, `/esim`, `/javasim`):** Pencarian destinasi instan, peta cakupan interaktif, 3 pilar solusi konektivitas, keunggulan produk, alur pemesanan, serta slider **What's New**.
- **Guest Checkout (`/checkout/{slug}`):** Kalkulasi harga & deposit transparan di server (`esim` & `javasim` beli putus tanpa deposit; `pocket_wifi` sewa harian min. 3 hari + deposit Rp 500.000 *refundable*) terhubung ke **DOKU Checkout**.
- **Real-Time Tracking (`/track`, `/orders/{order_code}`):** *Auto-polling* status pesanan tiap 4 detik tanpa mengekspos data sensitif (email di-masking; kode aktivasi/booking hanya dikirim ke email pelanggan).
- **What's New (`/whats-new/{slug}`):** Halaman detail artikel dengan 3 pilihan layout dinamis (`hero_top`, `split_left`, `split_right`) sesuai pengaturan Admin CMS.

### Admin CMS (`/login`, `/admin/*`)
- **Autentikasi Fortify:** Login split-screen dengan registrasi publik dinonaktifkan dan proteksi middleware `is_admin`.
- **Dashboard (`/admin/dashboard`):** Metrik KPI, *Conversion & Fulfillment Progress Strip*, serta ringkasan pesanan terbaru (*auto-polling* 10 detik).
- **Manajemen Produk (`/admin/products`):** CRUD lengkap dengan halaman khusus Tambah/Edit 2 kolom + *Live Preview*, filter tipe/status, toggle aktif, dan pagination.
- **Manajemen Pesanan (`/admin/orders`):** *Quick-filter* operasional, pagination, modal detail reaktif dengan *4-Step Order Timeline Stepper*, cross-navigation ke log webhook, serta tombol **Proses Ulang Fulfillment (Retry n8n)**.
- **What's New CMS (`/admin/articles`):** CRUD artikel dengan upload/URL gambar cover, pemilih 3 layout detail artikel, *Live Mini Preview*, toggle `Published`/`Draft`, dan pagination.
- **Log Otomatisasi (`/admin/automation-logs`):** Audit trail webhook inbound/outbound lengkap dengan status HTTP, filter arah/status, pagination, dan **JSONB Payload Inspector**.

### Otomatisasi n8n (`n8n-workflows/order-fulfillment.json`)
- Saat pembayaran terverifikasi `PAID`, Laravel mengirim payload ke n8n.
- n8n bercabang otomatis berdasarkan `product_type`:
  - **`esim`:** generate kode LPA + kirim email **HTML E-Voucher dengan QR Code**.
  - **`pocket_wifi` & `javasim`:** generate kode booking bandara (`JM-CGK-...`) / resi kurir (`JM-AWB-...`) + kirim email **HTML Konfirmasi Logistik**.
- Node terakhir mengirim callback ke `/api/v1/webhooks/n8n-callback` untuk mengubah status order menjadi `FULFILLED`.

---

## Cara Instalasi

### Prasyarat
- **PHP 8.3+** (ekstensi `pdo_pgsql`, `pgsql`, `mbstring`, `openssl`, `curl`)
- **Composer 2+**, **Node.js 20+**, & **npm**
- **PostgreSQL 15+** (buat database kosong, mis. `javamifi_connect`)
- *(Opsional untuk otomatisasi email)* **n8n** lokal via `npx n8n` atau Docker

### Langkah Instalasi

1. **Clone repository & masuk ke direktori proyek:**

   ```bash
   git clone <URL_REPOSITORY_GITHUB> javamifi-connect
   cd javamifi-connect
   ```

2. **Install dependency PHP & JavaScript:**

   ```bash
   composer install
   npm install
   ```

3. **Salin dan sesuaikan file `.env`:**

   ```bash
   cp .env.example .env
   ```

   *(Windows PowerShell: `Copy-Item .env.example .env`)*

   Atur konfigurasi utama di `.env`:

   ```env
   APP_NAME="JavaMifi Connect"
   APP_URL=http://localhost:8000 # atau http://javamifi.test jika memakai Laravel Herd

   DB_CONNECTION=pgsql
   DB_HOST=127.0.0.1
   DB_PORT=5432
   DB_DATABASE=javamifi_connect
   DB_USERNAME=postgres
   DB_PASSWORD=<PASSWORD_POSTGRES_ANDA>

   DOKU_CLIENT_ID=<DOKU_SANDBOX_CLIENT_ID>
   DOKU_SECRET_KEY=<DOKU_SANDBOX_SECRET_KEY>
   DOKU_IS_PRODUCTION=false
   DOKU_API_URL=https://api-sandbox.doku.com

   N8N_WEBHOOK_URL=http://localhost:5678/webhook/javamifi-order-paid
   N8N_CALLBACK_SECRET=javamifi-super-secret-2026
   ```

4. **Generate key, buat symlink storage, lalu jalankan migrasi & seeder:**

   ```bash
   php artisan key:generate
   php artisan storage:link
   php artisan migrate --seed
   ```

   > Seeder otomatis membuat akun Admin CMS (**`admin@javamifi.com`** / **`password`**), 22 produk awal, dan 5 artikel *What's New*.

---

## Cara Menjalankan Aplikasi

### 1. Menjalankan Web Aplikasi
- **Dengan Laravel Herd:** jalankan `npm run build`, lalu buka `http://<nama-folder>.test` (mis. `http://javamifi.test`).
- **Tanpa Herd (server lokal + Vite sekaligus):**

  ```bash
  composer run dev
  ```

  Aplikasi dapat diakses di `http://localhost:8000`.

### 2. Menjalankan Otomatisasi n8n (Opsional)
1. Jalankan n8n lokal:

   ```bash
   npx n8n
   ```

   *(Atau via Docker: `docker run -it --rm --name javamifi-n8n -p 5678:5678 n8nio/n8n`)*
2. Buka `http://localhost:5678` → buat workflow baru → **Import from File** → pilih `n8n-workflows/order-fulfillment.json`.
3. Pasang kredensial **SMTP** (Mailpit / Mailtrap / Gmail App Password port `465` SSL/TLS ON) pada node **Kirim E-Voucher eSIM** dan **Notifikasi Operasional & Pelanggan**.
4. Klik **Save** lalu nyalakan toggle **Active / Publish = ON**.

> **Catatan Webhook DOKU Lokal:** Untuk menerima webhook pembayaran DOKU Sandbox di lingkungan lokal, gunakan *tunnel* publik (seperti **ngrok** atau **Cloudflare Tunnel**) yang mengarah ke `/api/v1/webhooks/doku`.

### 3. Akun Demo Admin & Pengujian
- **Login Admin CMS:** `/login` → `admin@javamifi.com` / `password`
- **Verifikasi Build & Test:**

  ```bash
  npm run types:check
  npm run build
  php artisan test
  ```

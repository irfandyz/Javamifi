# JavaMifi Connect — Travel eSIM, Pocket WiFi & JavaSIM Booking Portal + Admin CMS

**JavaMifi Connect** adalah aplikasi web _booking_ konektivitas perjalanan internasional (**Java eSIM**, **Pocket WiFi 4G / Ultra 5G**, dan **JavaSIM Physical SIM**) yang dilengkapi **Storefront Guest Checkout**, **Real-Time Order Tracking**, **Admin CMS (Topbar-Only Maritime Workspace)**, integrasi pembayaran **DOKU Checkout (Sandbox)**, serta otomatisasi _fulfillment_ berbasis **n8n**.

---

## Ringkasan Sistem (_System Summary_)

### Alur Bisnis & Otomatisasi End-to-End

1. **Storefront & Guest Checkout (`/`, `/pocket-wifi`, `/esim`, `/javasim`, `/checkout/{slug}`):**
   - Pelanggan dapat memilih paket berdasarkan negara/wilayah atau membandingkan **Pocket WiFi**, **Java eSIM**, dan **JavaSIM** tanpa perlu login/registrasi (_Guest Checkout_).
   - Kalkulasi harga, durasi sewa, dan deposit flat **Rp 500.000** (untuk `pocket_wifi`) dihitung penuh di server melalui `OrderPricingService` serta mendukung tampilan konversi kurs (`IDR` / `USD` / `JPY`) via `CurrencyService`.
2. **Pembayaran DOKU Checkout (`/api/v1/checkout` & `/api/v1/webhooks/doku`):**
   - Checkout membuat transaksi DOKU Checkout API v1 dan menampilkan modal pembayaran `loadJokulCheckout`.
   - Status pesanan hanya berubah menjadi `PAID` melalui verifikasi _server-to-server_ HMAC-SHA256 (`Signature`) pada webhook `/api/v1/webhooks/doku` yang bersifat _idempotent_ (`lockForUpdate()`).
3. **Otomatisasi Fulfillment n8n (`OrderPaid` → `n8n` → `/api/v1/webhooks/n8n-callback`):**
   - Saat order berstatus `PAID`, event `OrderPaid` memicu `TriggerN8nFulfillment` untuk mengirim payload pesanan (termasuk `tracking_url`) ke webhook **n8n**.
   - Workflow n8n (`n8n-workflows/order-fulfillment.json`) bercabang berdasarkan `product_type`:
     - `esim`: menghasilkan kode aktivasi LPA (`LPA:1$rsp.javamifi.com$ACT-...`) dan mengirim email E-Voucher.
     - `pocket_wifi` / `javasim`: menghasilkan kode booking bandara (`JM-CGK-...`) atau resi kurir (`JM-AWB-...`) dan mengirim email konfirmasi logistik.
   - Node terakhir n8n memanggil `POST /api/v1/webhooks/n8n-callback` dengan header `X-N8N-Webhook-Secret` untuk mengubah `fulfillment_status` menjadi `FULFILLED` dan menyimpan `fulfillment_code`.
4. **Live Tracking & Admin CMS (`/track`, `/orders/{order_code}`, `/login`, `/admin/*`):**
   - Pelanggan memantau status pesanan secara _real-time_ di `/orders/{order_code}` (_auto-polling_ tiap 4 detik; data sensitif seperti email, WhatsApp, dan alamat tidak diekspos pada API publik).
   - Admin masuk melalui halaman `/login` (_Modern Split-Screen_ berbasis Laravel Fortify; registrasi publik dinonaktifkan) menuju workspace **Topbar-Only Maritime** (`/admin/dashboard`, `/admin/products`, `/admin/orders`, `/admin/automation-logs`) yang dilengkapi `usePoll(10000)` untuk sinkronisasi otomatis setiap 10 detik dan **JSONB Payload Inspector**.

### Arsitektur & Tech Stack

Aplikasi dibangun dengan pendekatan **Modern Monolith + REST API Layer** dengan prinsip _Thin Controller, Fat Service_:

- **Backend:** Laravel 13 (PHP 8.3+ / 8.4), Laravel Fortify (autentikasi Admin CMS), Laravel Wayfinder (typed route functions)
- **Frontend:** Inertia.js v3, React 19, TypeScript, Tailwind CSS v4, Lucide React
- **Database:** PostgreSQL (kolom `jsonb` untuk `products.specs` dan `automation_logs.payload`)
- **Payment Gateway:** DOKU Checkout API v1 (Sandbox) + verifikasi HMAC-SHA256
- **Automation Engine:** n8n (`n8n-workflows/order-fulfillment.json`)

### Struktur Modul Utama

```text
app/
├── Events/OrderPaid.php                 # Event saat pembayaran terverifikasi PAID
├── Listeners/TriggerN8nFulfillment.php  # Listener pemicu outbound webhook n8n
├── Http/
│   ├── Controllers/
│   │   ├── Web/                         # Inertia Controllers (Storefront & Admin CMS)
│   │   │   ├── StorefrontController.php
│   │   │   └── Admin/
│   │   │       ├── AdminDashboardController.php
│   │   │       ├── AdminProductController.php
│   │   │       ├── AdminOrderController.php
│   │   │       └── AdminAutomationLogController.php
│   │   └── Api/                         # Stateless JSON REST API (/api/v1/*)
│   │       ├── CheckoutController.php
│   │       ├── OrderStatusController.php
│   │       ├── DokuWebhookController.php
│   │       └── N8nCallbackController.php
│   ├── Middleware/EnsureUserIsAdmin.php # Proteksi role is_admin = true
│   └── Requests/                        # FormRequest validasi input
├── Models/                              # User, Product, Order, AutomationLog
└── Services/
    ├── CurrencyService.php              # Konversi kurs IDR / USD / JPY + cache & fallback
    ├── OrderPricingService.php          # Kalkulasi subtotal, deposit flat, & total IDR
    ├── PaymentGatewayService.php        # DOKU Checkout v1 session & verifikasi HMAC-SHA256
    └── N8nAutomationService.php         # Dispatcher webhook n8n & audit trail log
```

### Aturan Bisnis & Harga Terkunci (`OrderPricingService`)

| Tipe Produk   | Subtotal                            | Deposit                        | Total Bayar (IDR)        | Pengiriman                                                 |
| :------------ | :---------------------------------- | :----------------------------- | :----------------------- | :--------------------------------------------------------- |
| `esim`        | `price_per_day_idr` (beli putus)    | Rp 0                           | `subtotal_idr`           | Digital instan via email (LPA / QR)                        |
| `pocket_wifi` | `price_per_day_idr × duration_days` | Rp 500.000 (_flat refundable_) | `subtotal_idr + 500.000` | Airport Pickup (Soekarno-Hatta 24 Jam) / Home Delivery H-1 |
| `javasim`     | `price_per_day_idr` (beli putus)    | Rp 0                           | `subtotal_idr`           | Airport Pickup (Soekarno-Hatta 24 Jam) / Home Delivery H-1 |

---

## Panduan Instalasi dari GitHub (Untuk Instruktur / Reviewer)

### Prasyarat Sistem

- **Git**
- **PHP 8.3+** (disarankan PHP 8.4) beserta ekstensi `pdo_pgsql`, `pgsql`, `mbstring`, `openssl`, `curl`
- **Composer 2+**
- **Node.js 20+** & **npm**
- **PostgreSQL 15+** (buat database kosong, misalnya `javamifi_connect`)
- *(Opsional untuk demo otomatisasi penuh)* **n8n** lokal via Docker atau `npx n8n`

### Langkah Instalasi

1. **Clone repository dari GitHub:**

    ```bash
    git clone <URL_REPOSITORY_GITHUB> javamifi-connect
    cd javamifi-connect
    ```

2. **Install dependency PHP & JavaScript:**

    ```bash
    composer install
    npm install
    ```

3. **Salin dan konfigurasi file environment (`.env`):**

    ```bash
    cp .env.example .env
    ```

    *(Di Windows PowerShell: `Copy-Item .env.example .env`)*

    Sesuaikan konfigurasi berikut di `.env`:

    ```env
    APP_NAME="JavaMifi Connect"
    # Gunakan http://javamifi.test jika memakai Laravel Herd, atau http://localhost:8000 jika memakai php artisan serve
    APP_URL=http://localhost:8000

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

    # Sesuaikan dengan Production Webhook URL pada node Webhook di n8n Anda
    N8N_WEBHOOK_URL=http://localhost:5678/webhook/javamifi-order-paid
    N8N_CALLBACK_SECRET=javamifi-super-secret-2026
    ```

4. **Generate Application Key, jalankan migrasi database & seeder:**

    ```bash
    php artisan key:generate
    php artisan migrate --seed
    ```

    > Perintah ini otomatis membuat akun Admin CMS (`admin@javamifi.com` / `password`) dan mengisi 22 produk awal (`ProductSeeder`).

5. **Build aset frontend & jalankan aplikasi:**
    - **Jika menggunakan Laravel Herd** (situs otomatis tersedia di `http://<nama-folder>.test`, misal `http://javamifi.test`):
      ```bash
      npm run build
      ```
    - **Jika menjalankan manual tanpa Herd** (menjalankan server PHP, queue listener, dan Vite sekaligus):
      ```bash
      composer run dev
      ```
      Aplikasi dapat diakses melalui `http://localhost:8000`.

### Verifikasi & Pengujian (Opsional)

Untuk memastikan seluruh tipe TypeScript, build frontend, dan test suite berjalan bersih:

```bash
npm run types:check
npm run build
php artisan test
```

Atau jalankan pemeriksaan CI lengkap:

```bash
composer run ci:check
```

---

## Akun Demo Admin CMS & Katalog Awal

### Akses Admin CMS

- **URL Login:** `/login` (otomatis diarahkan ke `/admin/dashboard`)
- **Email:** `admin@javamifi.com`
- **Password:** `password`
- **Menu Admin CMS:**
    - `/admin/dashboard` — KPI metrik pesanan, *Featured Navy Revenue Card*, *Operational Conversion & Fulfillment Progress Strip*, serta tabel *5 Pesanan Terbaru* dengan cross-navigation ke detail pesanan (_auto-polling_ 10 detik)
    - `/admin/products`, `/admin/products/create`, `/admin/products/{product}/edit` — CRUD katalog produk Pocket WiFi, Java eSIM & JavaSIM dengan halaman form 2 kolom (*Live Preview* kartu & aturan deposit), filter tipe/status, pagination, serta toggle aktif/nonaktif
    - `/admin/orders` — *Quick-Filter Operasional* (`Semua`, `Menunggu Bayar`, `Perlu Perhatian`, `Selesai`), pagination, modal detail reaktif dengan *4-Step Visual Order Timeline Stepper* (_auto-polling_ 10 detik), salin `order_code` / `fulfillment_code`, tautan ke log webhook (`?q={order_code}`), serta tombol **Proses Ulang Fulfillment** untuk pesanan `PAID`
    - `/admin/automation-logs` — Audit trail webhook (`Inbound DOKU`, `Outbound n8n`, `Inbound Callback`, `Inbound Midtrans`) dengan *HTTP Status Pill*, *Left Status Accent Bar*, pagination, deep-link `?q=`, dan **JSONB Payload Inspector** (_auto-polling_ 10 detik)

### Akses Storefront (Guest Checkout)

- `/` — Beranda dengan 3 Pilar Solusi Konektivitas (`Pocket WiFi`, `Java eSIM`, `JavaSIM`), pencarian destinasi instan, dan tabel perbandingan 3 solusi
- `/pocket-wifi` — Katalog aktif Pocket WiFi 4G & Ultra 5G
- `/esim` — Katalog aktif Java eSIM (kelas GO, MAX, ULTRA)
- `/javasim` — Katalog aktif JavaSIM Physical SIM Prabayar (kelas Domestik, Single, Plus, Regional)
- `/checkout/{slug}` — Formulir _Guest Checkout_ + kalkulasi biaya & deposit transparan + pilihan metode pembayaran & **DOKU Checkout**
- `/track` — Pencarian pesanan menggunakan `order_code`
- `/orders/{order_code}` — Halaman status pesanan dengan _auto-polling_ setiap 4 detik

### Katalog Produk Seed (`ProductSeeder`)

| Produk                                           | Tipe          | Wilayah / Negara              | Kuota                      |          Harga |    Deposit |
| :----------------------------------------------- | :------------ | :---------------------------- | :------------------------- | -------------: | ---------: |
| Pocket WiFi 4G Singapura & Indonesia             | `pocket_wifi` | Singapura (`single`)          | 4G Savvy • 1 GB/hari       |   Rp 25.000/hr | Rp 500.000 |
| Pocket WiFi 4G Jepang Savvy                      | `pocket_wifi` | Jepang (`single`)             | 4G Savvy • 1 GB/hari       |   Rp 40.000/hr | Rp 500.000 |
| Pocket WiFi 4G Korea Selatan Savvy               | `pocket_wifi` | Korea Selatan (`single`)      | 4G Savvy • 1 GB/hari       |   Rp 40.000/hr | Rp 500.000 |
| Pocket WiFi 4G Plus Vietnam                      | `pocket_wifi` | Vietnam (`single`)            | 4G Plus • True Unlimited   |   Rp 75.000/hr | Rp 500.000 |
| Pocket WiFi 4G China                             | `pocket_wifi` | China (`single`)              | 4G Savvy • 1 GB/hari       |   Rp 75.000/hr | Rp 500.000 |
| Pocket WiFi 4G All Europe                        | `pocket_wifi` | Eropa (`regional`)            | 4G Savvy • All Europe      |  Rp 100.000/hr | Rp 500.000 |
| Pocket WiFi 4G Umrah & Arab Saudi                | `pocket_wifi` | Arab Saudi (`single`)         | 4G Plus • True Unlimited   |  Rp 110.000/hr | Rp 500.000 |
| Pocket WiFi Ultra 5G SEA                         | `pocket_wifi` | Asia Tenggara (`regional`)    | Ultra 5G • 20 GB/hari      |  Rp 125.000/hr | Rp 500.000 |
| Pocket WiFi Ultra 5G Asia 15 Negara              | `pocket_wifi` | Asia (`regional`)             | Ultra 5G • 20 GB/hari      |  Rp 150.000/hr | Rp 500.000 |
| Pocket WiFi Ultra 5G Global 70 Negara            | `pocket_wifi` | Global (`global`)             | Ultra 5G • 20 GB/hari      |  Rp 175.000/hr | Rp 500.000 |
| Pocket WiFi Ultra 5G Global 160 Negara           | `pocket_wifi` | Global (`global`)             | Ultra 5G • 20 GB/hari      |  Rp 375.000/hr | Rp 500.000 |
| Java eSIM GO Singapura & ASEAN 5 Negara (5 Hari) | `esim`        | Asia Tenggara (`regional`)    | Fixed 5 GB • 5 Hari        |  Rp 29.000/pkt |       Rp 0 |
| Java eSIM MAX Jepang (7 Hari)                    | `esim`        | Jepang (`single`)             | Harian 2 GB/hari • 7 Hari  |  Rp 79.000/pkt |       Rp 0 |
| Java eSIM ULTRA Korea Selatan 5G (7 Hari)        | `esim`        | Korea Selatan (`single`)      | Harian 2 GB/hari • 7 Hari  |  Rp 99.000/pkt |       Rp 0 |
| Java eSIM MAX Lintas Asia 15 Negara (15 Hari)    | `esim`        | Asia (`regional`)             | Fixed 10 GB • 15 Hari      | Rp 129.000/pkt |       Rp 0 |
| Java eSIM MAX Eropa 35+ Negara (15 Hari)         | `esim`        | Eropa (`regional`)            | Harian 1 GB/hari • 15 Hari | Rp 189.000/pkt |       Rp 0 |
| Java eSIM ULTRA Global 72 Negara (30 Hari)       | `esim`        | Global (`global`)             | Fixed 20 GB • 30 Hari      | Rp 249.000/pkt |       Rp 0 |
| JavaSIM Indonesia Domestik (30 Hari)             | `javasim`     | Indonesia (`single`)          | Fixed 10 GB • 30 Hari      |  Rp 49.000/pkt |       Rp 0 |
| JavaSIM Jepang 3 GB (7 Hari)                     | `javasim`     | Jepang (`single`)             | Fixed 3 GB • 7 Hari        |  Rp 69.000/pkt |       Rp 0 |
| JavaSIM Jepang 30 GB (30 Hari)                   | `javasim`     | Jepang (`single`)             | Fixed 30 GB • 30 Hari      | Rp 219.000/pkt |       Rp 0 |
| JavaSIM Asia 11 Negara (15 Hari)                 | `javasim`     | Asia (`regional`)             | Fixed 10 GB • 15 Hari      | Rp 119.000/pkt |       Rp 0 |
| JavaSIM Asia-Australia 27 Negara (30 Hari)       | `javasim`     | Asia & Australia (`regional`) | Fixed 20 GB • 30 Hari      | Rp 259.000/pkt |       Rp 0 |

---

## Ringkasan REST API (`/api/v1/*`) & Keamanan

Seluruh endpoint API berada di `routes/api.php` (stateless, bebas CSRF) dengan format respons JSON terstandarisasi `{ "status": "success"|"error", "data": ... }`:

| Method | Endpoint                             | Fungsi                                                  | Keamanan & Catatan                                                                                                                                                                                            |
| :----- | :----------------------------------- | :------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `POST` | `/api/v1/checkout`                   | Membuat pesanan baru & sesi DOKU Checkout               | Validasi via `StoreCheckoutRequest` (termasuk pilihan `payment_method`); kalkulasi harga & deposit dilakukan penuh di server (`OrderPricingService`).                                                         |
| `GET`  | `/api/v1/orders/{order_code}/status` | _Auto-polling_ status pesanan di halaman tracking       | **Privasi Tracking:** tidak mengekspos `customer_email` mentah (di-masking), `customer_whatsapp`, `delivery_address`, maupun `fulfillment_code` sensitif (kode aktivasi/booking hanya dikirim ke email pelanggan & tampil di Admin CMS). |
| `POST` | `/api/v1/webhooks/doku`              | Menerima notifikasi pembayaran DOKU Checkout            | **Verifikasi HMAC-SHA256 `Signature`** (_server-to-server_ via `hash_equals()`) + **Idempotency** (`lockForUpdate()`, notifikasi ulang untuk order yang sudah `PAID` diabaikan agar n8n tidak terpicu ganda). |
| `POST` | `/api/v1/webhooks/n8n-callback`      | Menerima pembaruan `fulfillment_code` & status dari n8n | Wajib menyertakan header `X-N8N-Webhook-Secret` yang diverifikasi menggunakan `hash_equals()` terhadap `config('services.n8n.callback_secret')`.                                                              |

Seluruh aktivitas _inbound_ dan _outbound_ webhook dicatat pada tabel `automation_logs` (`jsonb`) sehingga dapat diaudit dan dikirim ulang melalui Admin CMS.

> **Catatan Pengujian Webhook DOKU di Lokal:** Karena DOKU Sandbox mengirim notifikasi pembayaran (`POST /api/v1/webhooks/doku`) dari internet ke server Anda, gunakan _tunnel_ publik (misalnya **ngrok** atau **Cloudflare Tunnel**) yang mengarah ke server lokal lalu daftarkan URL `<TUNNEL_URL>/api/v1/webhooks/doku` pada dashboard DOKU Sandbox (atau uji verifikasi signature & idempotency via `php artisan test`).

---

## Panduan Setup & Import Workflow n8n

File workflow siap pakai tersedia di [`n8n-workflows/order-fulfillment.json`](n8n-workflows/order-fulfillment.json) dan sudah dilengkapi template **HTML Email** (*E-Voucher QR Code eSIM* & *Konfirmasi Logistik Pocket WiFi / JavaSIM*) serta *callback* otomatis ke Laravel berdasarkan `tracking_url` (tidak memerlukan konfigurasi `$env` tambahan di n8n).

### 1. Jalankan n8n Lokal

- **Opsi A — Lokal via `npx n8n` (paling cepat, langsung terhubung ke `localhost` / Laravel Herd):**

  ```bash
  npx n8n
  ```

- **Opsi B — Docker:**

  ```bash
  docker run -it --rm --name javamifi-n8n -p 5678:5678 n8nio/n8n
  ```

  > **Catatan Docker:** Jika n8n berjalan di dalam container Docker, pastikan `APP_URL` di `.env` Laravel dapat diakses dari container (misalnya `http://host.docker.internal:8000` atau URL tunnel publik) agar node **Callback ke Laravel** dapat menjangkau endpoint `/api/v1/webhooks/n8n-callback`.

### 2. Import, Pasang Kredensial Email & Aktifkan Workflow

1. Buka dashboard n8n di `http://localhost:5678`.
2. Buat workflow baru (**Create Workflow**) → klik menu titik tiga (kanan atas) → pilih **Import from File** → pilih `n8n-workflows/order-fulfillment.json`.
3. Path webhook pada node **Webhook Order Paid** otomatis terkunci ke `javamifi-order-paid` (`http://localhost:5678/webhook/javamifi-order-paid`), sehingga langsung cocok dengan nilai default `N8N_WEBHOOK_URL` pada `.env.example`.
4. Pasang kredensial **SMTP** pada kedua node email (**Kirim E-Voucher eSIM** dan **Notifikasi Operasional & Pelanggan**):
   - **Untuk testing lokal:** gunakan **Mailpit** (`127.0.0.1:1025`) atau **Mailtrap Sandbox**.
   - **Untuk kirim nyata via Gmail SMTP:** gunakan Host `smtp.gmail.com`, Port **`465`**, **SSL/TLS = ON**, Password = **Gmail App Password** (16 karakter), dan ubah field **From Email** menjadi alamat Gmail Anda (mis. `JavaMifi Connect <emailanda@gmail.com>`).
5. Pastikan header `X-N8N-Webhook-Secret` pada node **Callback ke Laravel** sama persis dengan `N8N_CALLBACK_SECRET` di `.env` Laravel (default: `javamifi-super-secret-2026`).
6. Klik **Save**, lalu nyalakan toggle **Active / Publish = ON** (hijau di pojok kanan atas). Jika baru mengubah `.env`, jalankan `php artisan config:clear`.

### 3. Alur Eksekusi Workflow

1. **Webhook Order Paid** menerima payload JSON dari Laravel (`order_code`, `product_type`, `product_name`, `country`, `departure_date`, `duration_days`, `total_idr`, data pelanggan, `delivery_method`, dan `tracking_url`).
2. **IF Node** bercabang berdasarkan `product_type`:
    - **`esim`:** menghasilkan kode aktivasi LPA (`LPA:1$rsp.javamifi.com$ACT-XXXXXXXX`) dan mengirim email **HTML E-Voucher** lengkap dengan **QR Code aktivasi**, panduan 3 langkah, dan tombol `tracking_url`.
    - **`pocket_wifi` & `javasim`:** menghasilkan kode booking bandara (`JM-CGK-XXXXXX`) atau resi kurir (`JM-AWB-XXXXXX`) dan mengirim email **HTML Konfirmasi Logistik** secara dinamis (`pocket_wifi` menampilkan instruksi modem & kebijakan deposit Rp 500.000 *refundable*, sedangkan `javasim` menampilkan informasi kartu fisik prabayar tanpa deposit).
3. **Callback ke Laravel** mengekstrak base URL dari `tracking_url` secara otomatis dan mengirim `POST /api/v1/webhooks/n8n-callback` dengan header `X-N8N-Webhook-Secret` untuk memperbarui `fulfillment_code` serta mengubah `fulfillment_status` menjadi `FULFILLED`.

---

## Catatan Arsitektur & Pengembangan Lanjutan (_Production Roadmap_)

Untuk menjaga fokus ruang lingkup *technical test* tetap bersih dan bebas *over-engineering*, beberapa kapabilitas skala produksi berikut dirancang sebagai tahap pengembangan lanjutan:

1. **Pembatalan & Refund Pesanan (`Cancel / Refund Policy`):**
   - Pesanan `PENDING` saat ini mengikuti mekanisme *auto-expire* dari payment gateway (`EXPIRED`) dan dapat dilengkapi *scheduled job* (`orders:expire-stale`) serta aksi pembatalan khusus Admin CMS.
   - Pesanan `PAID` dibedakan berdasarkan tipe produk: **`esim`** bersifat *non-refundable* setelah kode LPA/QR terkirim (`FULFILLED`), sedangkan **`pocket_wifi` / `javasim`** dapat dibatalkan sebelum pengiriman (H-2) melalui Refund API payment gateway dengan status `REFUNDED` dan audit trail.
2. **Siklus Pengembalian Pocket WiFi & Penyelesaian Deposit Rp 500.000:**
   - Dipisahkan dari `fulfillment_status` ke entitas `rental_returns` (`IN_USE` → `RETURNED_PENDING_QC` → `INSPECTED_OK` / `DAMAGED_DEDUCTED`) beserta `deposit_status` (`HELD` → `REFUND_PROCESSING` → `REFUNDED`) dan workflow n8n pengingat pengembalian H-1 sebelum tanggal pulang.
3. **Skalabilitas Trafik Tinggi (_High Concurrency_):**
   - Selain `lockForUpdate()` pada webhook dan *caching* 1 jam pada `CurrencyService` yang sudah diterapkan, skala produksi dapat ditingkatkan dengan memindahkan `SESSION_DRIVER`, `CACHE_STORE`, dan `QUEUE_CONNECTION` ke **Redis + Laravel Horizon** (menjalankan outbound webhook n8n secara asinkron via `ShouldQueue`), mengganti *auto-polling* dengan **Laravel Reverb (WebSockets)**, serta menambahkan *rate limiting* dan *soft-reservation* stok fisik modem.
4. **Dukungan Pelanggan (_Customer Support_):**
   - Sesuai batasan ruang lingkup proyek, fitur *live chat* 24/7 dan aplikasi *JavaConnect* ditampilkan sebatas *branding* Storefront; untuk kebutuhan produksi ringan dapat dihubungkan langsung ke jalur **WhatsApp CS** (`wa.me`) dengan pesan otomatis berisi `order_code`.

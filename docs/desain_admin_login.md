# Blueprint Desain Admin CMS (Topbar-Only) & Split Login — JavaMifi Connect

Dokumen ini adalah spesifikasi desain visual, struktur layout, dan pengalaman pengguna (*implementation-ready blueprint*) untuk me-redesign **Halaman Login (`/login`)** dan **Admin CMS (`/admin/*`)** agar tampil modern, lega, dan selaras dengan identitas **JavaMifi Connect** (Biru Samudra, Deep Maritime Navy, Kuning Emas, dan Clean Canvas).

Acuan wajib yang dipatuhi:
- `.agents/rules/javamifi-antislop-ui.md` (Anti-Slop, folder *lowercase*, **Wayfinder**, `tabular-nums`, Lucide React, nol emoji)
- `.agents/rules/javamifi-architecture.md` (Fortify Auth + middleware `admin`, tanpa mengubah logic backend)

---

## Bab 1 — Prinsip Redesign & Keselarasan Brand

### 1.1 Masalah Desain Sebelumnya
1. **Admin Panel terasa kuno:** Memakai sidebar vertikal kiri (`w-64`) padahal hanya memiliki **4 menu utama** (*Dashboard*, *Produk*, *Pesanan*, *Log Otomatisasi*), sehingga ruang tabel dan filter terasa sempit.
2. **Halaman Login terasa generik:** Menggunakan `AuthSimpleLayout` bawaan starter kit yang polos dan terputus dari karakter visual Storefront JavaMifi.
3. **Sinkronisasi Layar:** Data backend sudah otomatis diperbarui oleh webhook DOKU dan n8n, namun layar Admin belum menyegarkan data secara berkala di latar belakang (*live polling*).

### 1.2 Solusi Utama
- **Topbar-Only Maritime Workspace (`admin-layout.tsx`):** Menghapus sidebar kiri sepenuhnya dan menggantinya dengan **1 Sticky Topbar `#0C1E35`** bergaya *Floating Segmented Navigation Pill*—identik dengan karakter Topbar Storefront sehingga area tabel mendapatkan lebar penuh (`max-w-7xl`).
- **Modern Split-Screen Login (`pages/auth/login.tsx`):** Mempertahankan 100% engine **Laravel Fortify** (`store.form()`, `PasskeyVerify`, error handling, remember me) di dalam layout 2 kolom modern.
- **Live Auto-Polling (`usePoll` Inertia v3):** Menambahkan pembaruan otomatis ringan tiap `10000ms` (10 detik) pada halaman operasional (`dashboard`, `orders`, `automation-logs`).

### 1.3 Token Warna & Tipografi (Konsisten dengan Storefront)
- **Topbar & Panel Brand:** `#0C1E35` (*Deep Maritime Navy*) dengan logo resmi `/assets/image/javamifi-logo.png` (putih + kuning).
- **Aksen Utama:** `#0369A1` / `#0284C7` (*Ocean Blue*) untuk tombol utama & tab aktif.
- **Aksen Sekunder:** `#FBBF24` (*Warm Amber/Gold*) untuk pill `Admin CMS`, garis aksen halus, dan highlight status aktif.
- **Canvas & Surface:** `#F8FAFC` (*Slate Canvas* latar workspace) dan `#FFFFFF` (kartu KPI, toolbar, tabel, modal) dengan border presisi `border-slate-200`.
- **Tipografi:** `Sora` untuk heading (`h1`, `h2`, `h3`) dan `DM Sans` untuk teks UI + `tabular-nums` pada seluruh angka metrik, nominal IDR, dan timestamp.

---

## Bab 2 — Blueprint Halaman Login (`/login` — Modern Split-Screen)

### 2.1 ASCII Wireframe (Desktop ≥ 1024px)
```text
+===================================================================================================+
| [PANEL KIRI: #0C1E35 -> #0369A1, ~45% Lebar]   | [PANEL KANAN: #FFFFFF Clean Canvas, ~55% Lebar] |
| [Subtle World Coordinate SVG - opacity 0.08]   |                                                  |
|                                                |   [<- Kembali ke Storefront]                     |
|   [Logo: /assets/image/javamifi-logo.png]      |                                                  |
|                                                |       +------------------------------------+     |
|   --- PORTAL OPERASIONAL                       |       |  [Badge: Admin CMS]                |     |
|                                                |       |  Masuk ke JavaMifi Connect         |     |
|   Pusat Kendali Konektivitas                   |       |  Kelola katalog, pesanan & log.    |     |
|   Global JavaMifi Connect.                     |       |                                    |     |
|                                                |       |  Alamat Email                      |     |
|   Kelola katalog Pocket WiFi, Java eSIM,       |       |  [ admin@javamifi.com            ] |     |
|   dan JavaSIM beserta transaksi & fulfillment. |       |                                    |     |
|                                                |       |  Kata Sandi        Lupa sandi?     |     |
|   +----------------------------------------+   |       |  [ ••••••••••••                  ] |     |
|   | [Package] 3 Pilar Produk Terintegrasi  |   |       |                                    |     |
|   | [Shield]  Verifikasi Pembayaran DOKU   |   |       |  [x] Ingat sesi masuk saya         |     |
|   | [Activity] Audit Trail Webhook Real-time|   |       |                                    |     |
|   +----------------------------------------+   |       |  [     Masuk ke Admin CMS  ->    ] |     |
|                                                |       +------------------------------------+     |
|   © JavaMifi Connect • Internal Admin Portal   |                                                  |
+===================================================================================================+
```

### 2.2 Spesifikasi Layout & Komponen (`resources/js/pages/auth/login.tsx`)
- **Melepas `AuthSimpleLayout` Bawaan:** Gunakan custom layout function `Login.layout = (page: ReactNode) => page;` agar halaman `/login` tampil penuh layar (*full-bleed split screen*) tanpa terbungkus kartu sempit bawaan starter kit.
- **Panel Kiri (`hidden lg:flex lg:w-[46%] flex-col justify-between bg-gradient-to-br from-[#0C1E35] via-[#0E3156] to-[#0369A1] p-12 text-white relative overflow-hidden`):**
  - Latar SVG garis lintang/bujur halus (`opacity-[0.08]`) + cahaya radial lembut Ocean Sky (`#0EA5E9`).
  - Logo resmi `<img src="/assets/image/javamifi-logo.png" alt="JavaMifi" className="h-9 w-auto object-contain" />`.
  - *Editorial Eyebrow* dengan garis kuning emas `w-8 h-px bg-amber-400` + `PORTAL OPERASIONAL`.
  - Headline `Sora` `font-bold text-3xl xl:text-4xl leading-tight`.
  - 3 highlight kapabilitas ringkas (tanpa kotak berat — cukup list bersih dengan ikon `Package`, `ShieldCheck`, `Activity` di dalam wadah ikon `bg-white/10 text-amber-300 rounded-xl`).
- **Panel Kanan (`flex-1 flex flex-col justify-between bg-white px-6 py-8 sm:px-12`):**
  - **Mobile Brand Header (`lg:hidden`):** Strip kecil `#0C1E35` rounded-2xl di atas form yang menampilkan logo `javamifi-logo.png` + pill `Admin CMS`, plus link `Kembali ke Storefront` (`home()` via Wayfinder).
  - **Form Container (`w-full max-w-md mx-auto`):**
    - Pertahankan `<PasskeyVerify />` dan `<Form {...store.form()} resetOnSuccess={['password']}>` milik Fortify.
    - Input `h-11 rounded-xl border-slate-200 bg-slate-50/60 focus:bg-white focus-visible:border-sky-600 focus-visible:ring-sky-500/20`.
    - Tombol submit tegas `h-11 w-full rounded-xl bg-[#0C1E35] text-white font-semibold hover:bg-sky-700 transition-colors` dengan `Spinner` saat `processing`.

---

## Bab 3 — Blueprint `AdminLayout` (Topbar-Only Maritime Workspace)

### 3.1 ASCII Wireframe (Desktop ≥ 1024px)
```text
+===================================================================================================+
| [Logo: javamifi-logo.png] [Admin] | (Dashboard) (Produk) (Pesanan) (Log Otomatisasi) | [Live] [Storefront] [Keluar] |
+===================================================================================================+
|                                                                                                   |
|   [Judul Halaman (Sora)]                                              [Tombol Aksi Utama / +]     |
|   Subtitle singkat operasional...                                                                 |
|                                                                                                   |
|   [Flash Alert Banner jika ada success / error]                                                   |
|                                                                                                   |
|   +-------------------------------------------------------------------------------------------+   |
|   |                                                                                           |   |
|   |                        Konten Halaman (Lebar Penuh max-w-7xl)                             |   |
|   |                                                                                           |   |
|   +-------------------------------------------------------------------------------------------+   |
+===================================================================================================+
```

### 3.2 Spesifikasi Topbar & Area Konten (`resources/js/layouts/admin-layout.tsx`)
1. **Sticky Dark Maritime Topbar (`sticky top-0 z-40 border-b border-white/10 bg-[#0C1E35] text-white shadow-lg shadow-slate-950/15`):**
   - Container `mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8`.
   - **Kiri (Brand):**
     - Link ke `adminDashboard()` berisi `<img src="/assets/image/javamifi-logo.png" alt="JavaMifi" className="h-7 w-auto object-contain sm:h-8" />` + pill tipis `rounded-full border border-amber-400/35 bg-amber-400/15 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-amber-300 uppercase` bertuliskan `Admin CMS`.
   - **Tengah — Floating Segmented Navigation Pill (`hidden lg:flex`):**
     - Pembungkus: `inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1`.
     - 4 Menu (semua via **Wayfinder**):
       1. `Dashboard` (`LayoutDashboard`)
       2. `Produk` (`Package`)
       3. `Pesanan` (`ShoppingBag`)
       4. `Log Otomatisasi` (`Activity`)
     - **Active State:** `rounded-full bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs` (ditambah indikator titik `bg-amber-400` kecil atau kontras tegas).
     - **Default State:** `rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white`.
   - **Kanan (Workspace Controls & Mobile Trigger):**
     - **Badge Identitas Admin (`hidden xl:inline-flex`):** Nama admin (`auth.user.name`) dengan ikon `ShieldCheck` halus (`text-sky-300`).
     - **Tombol `Storefront`:** Link ke `home()` (`target="_blank"` atau langsung) dengan ikon `ExternalLink`, gaya `rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-400/50 hover:text-white`.
     - **Tombol `Keluar`:** Menjalankan `router.post(logout.url())`, gaya `rounded-full border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/20 hover:text-white`.
     - **Mobile Menu Button (`lg:hidden`):** Membuka dropdown drawer gelap `#091729` berisi 4 menu + *Storefront* + *Keluar*.

2. **Area Konten Utama (`min-h-screen bg-[#F8FAFC] flex flex-col`):**
   - **Page Header Strip (`bg-white border-b border-slate-200`):**
     - Di dalam `mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8`: judul halaman `font-display text-2xl font-bold tracking-tight text-slate-900`, `subtitle` di bawahnya, dan slot `actions` di kanan (sejajar rapi tanpa menumpuk).
   - **Body Workspace (`mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8`):**
     - Flash notification banner (`success` emerald / `error` rose) yang bersih dan dapat ditutup.

---

## Bab 4 — Live Auto-Refresh & Elevasi Konten, Tabel & Visualisasi Admin CMS

### 4.1 Live Auto-Polling (`usePoll` dari `@inertiajs/react`)
- Terapkan `usePoll(10000)` pada:
  - `resources/js/pages/admin/dashboard.tsx` (metrik & 5 pesanan terbaru)
  - `resources/js/pages/admin/orders/index.tsx` (daftar pesanan; modal detail membaca `orders.find((o) => o.id === selectedOrderId)` secara reaktif)
  - `resources/js/pages/admin/automation-logs/index.tsx` (daftar log & metrik)
- Gunakan komponen reusable `resources/js/components/admin/live-sync-indicator.tsx`: titik hijau `bg-emerald-500` berdenyut lembut (`animate-ping`) + teks `Sinkronisasi otomatis` di slot `actions` header halaman.

### 4.2 Elevasi Dashboard (`resources/js/pages/admin/dashboard.tsx`)
Untuk memecah kesan statis 4 kotak putih yang seragam, Dashboard ditingkatkan dengan hierarki visual berikut:
1. **Featured Maritime Revenue Card:**
   - Kartu KPI ke-4 (**Total Pendapatan (IDR)**) ditampilkan sebagai kartu aksen utama berlatar Deep Maritime Navy (`bg-[#0C1E35] text-white border-[#0C1E35]`) dengan ikon beraksen emas (`bg-amber-400/15 text-amber-300 border-amber-400/30`), angka `Sora` besar `tabular-nums`, dan teks keterangan `text-sky-200/80`.
   - 3 Kartu KPI lainnya (`Total Pesanan`, `Pesanan Terbayar (PAID)`, `Terpenuhi (FULFILLED)`) mempertahankan surface `#FFFFFF` dengan garis aksen atas tipis (`border-t-2 border-t-sky-600`, `border-t-emerald-500`, `border-t-teal-500`) dan `tabular-nums`.
2. **Operational Conversion & Fulfillment Progress Strip:**
   - Tambahkan blok visualisasi progres ringan (pure CSS progress bar tanpa library chart berat) yang menampilkan 2 metrik rasio secara langsung dengan `tabular-nums`:
     - **Rasio Pembayaran (`Payment Rate`):** `(metrics.paid_orders / metrics.total_orders) × 100%` dengan progress bar `bg-emerald-500`.
     - **Rasio Pemenuhan (`Fulfillment Rate`):** `(metrics.fulfilled_orders / metrics.paid_orders) × 100%` dengan progress bar `bg-sky-600`.
   - **Guard Division-by-Zero & Clamping:** Jika `metrics.total_orders === 0`, `Payment Rate` wajib mengembalikan `0%` (bukan `NaN%`); jika `metrics.paid_orders === 0`, `Fulfillment Rate` wajib mengembalikan `0%` (bukan `NaN%`). Kedua nilai rasio wajib di-*clamp* pada rentang `0–100%` sebelum dirender ke teks maupun lebar progress bar.
3. **Tabel "5 Pesanan Terbaru" yang Lebih Hidup & Cross-Navigation:**
   - Gunakan komponen modular `InitialsAvatar` (`h-8 w-8 rounded-full` dengan 2 huruf inisial, mis. `NV`) di samping nama pelanggan (`customer_name`).
   - **Cross-Navigation ke Manajemen Pesanan:** Baris dapat di-hover dengan aksen lembut (`hover:bg-sky-50/40`) dan klik pada baris atau `order_code` langsung mengarahkan ke `/admin/orders?q={order_code}` menggunakan **Wayfinder** + query param `q` (tanpa URL *hardcoded*) agar admin langsung melihat detail transaksi terkait.

### 4.3 Unified Surface Table & Visual Row Anchors (Produk, Pesanan, Log Otomatisasi)
Untuk menghilangkan kesan "spreadsheet datar" dan memotong jarak kosong antar kotak, seluruh halaman tabel menggunakan pola **Unified Table Card** (filter/command bar menyatu di bagian atas satu wadah `rounded-2xl border border-slate-200 bg-white shadow-xs` yang dipisahkan `border-b border-slate-200` dengan tabel):

1. **Manajemen Produk (`resources/js/pages/admin/products/index.tsx`):**
   - **Unified Command Header:** Segmented filter tab (`Semua`, `Pocket WiFi`, `Java eSIM`, `JavaSIM`, `Aktif`, `Nonaktif`) + input pencarian + ringkasan jumlah hasil menyatu di atas tabel.
   - **Product Type Icon Tile (`ProductTypeTile`, `h-10 w-10 rounded-xl`):** Di kolom pertama setiap baris produk, tampilkan kotak ikon khas per pilar agar katalog terbaca instan:
     - `esim`: `bg-sky-50 text-sky-700 border-sky-200` (`Smartphone`)
     - `pocket_wifi`: `bg-[#0C1E35] text-amber-300 border-[#0C1E35]` (`Wifi`)
     - `javasim`: `bg-amber-50 text-amber-800 border-amber-200` (`Cpu`)
   - Header tabel seragam: `bg-slate-50/80 text-xs font-medium uppercase tracking-wider text-slate-500`.

2. **Manajemen Pesanan (`resources/js/pages/admin/orders/index.tsx`):**
   - **Quick-Filter Operasional:** Di bagian atas *Unified Command Header*, sediakan segmented tabs dengan *counter badge* `tabular-nums` untuk mempercepat triase operasional:
     - `Semua` (seluruh pesanan)
     - `Menunggu Bayar` (`payment_status === 'PENDING'`)
     - `Perlu Perhatian` (`payment_status === 'PAID' && fulfillment_status !== 'FULFILLED'`)
     - `Selesai` (`fulfillment_status === 'FULFILLED'`)
   - **Unified Command Header & Deep-Link `?q=`:** Search bar + filter `Pembayaran` + filter `Pemenuhan` + tombol `Reset Filter` + status jumlah pesanan menyatu di atas tabel. Saat inisialisasi state `searchQuery`, baca parameter query `?q=` dari URL agar *deep-link* dari tabel *5 Pesanan Terbaru* di Dashboard langsung menyaring daftar pesanan.
   - **Visual Row Anchors:**
     - **Initials Avatar** (`InitialsAvatar`, `h-8 w-8 rounded-full`) di kolom Pelanggan agar daftar pesanan mudah dipindai.
     - **Quick Copy `order_code`:** Tombol salin kecil (`Copy` / `Check`) langsung di samping `order_code` pada baris tabel. Handler `onClick` wajib memanggil `e.stopPropagation()` agar aksi salin tidak memicu pembukaan modal detail pesanan.
     - **Delivery Method Pill:** Indikator ringkas metode pengiriman (`Digital` / `Airport Pickup` / `Home Delivery`) dengan ikon Lucide (`Zap` / `MapPin` / `Truck`) pada baris tabel.
     - **Transparansi Deposit `Pocket WiFi`:** Pada baris dengan `deposit_idr > 0`, tampilkan sub-label halus berformat `tabular-nums` tepat di bawah nominal `total_idr` (mis. `+ Deposit Rp 500.000` dengan `text-[11px] text-slate-500`) agar rincian deposit *refundable* langsung terlihat di tabel.
   - **Visual Order Timeline Stepper (`OrderTimelineStepper`) di Modal Detail Pesanan:**
     - Tambahkan *4-step horizontal timeline* di bagian atas modal detail pesanan yang reaktif terhadap `usePoll(10000)` agar admin langsung melihat posisi alur transaksi:
       1. `Order Dibuat` (selalu selesai — hijau)
       2. `Pembayaran DOKU` (hijau jika `PAID`, amber jika `PENDING`, merah jika `EXPIRED`/`FAILED`)
       3. `Otomatisasi n8n` (hijau jika `FULFILLED`, amber jika `PROCESSING`, merah jika `FAILED`, netral jika `WAITING`)
       4. `Selesai / Fulfilled` (hijau jika `FULFILLED` & memiliki `fulfillment_code`)
   - **Cross-Navigation ke Log Otomatisasi:** Di dalam modal detail pesanan, tampilkan tombol/tautan `Lihat {automation_logs_count} Log Webhook` (dengan ikon `ArrowRight` dari Lucide React) menuju `/admin/automation-logs?q={order_code}` via **Wayfinder** + query param `q`, memanfaatkan field `automation_logs_count` yang sudah ada di kontrak `AdminOrderItem`.

3. **Log Otomatisasi (`resources/js/pages/admin/automation-logs/index.tsx`):**
   - **3 Kartu Metrik Ringkas** dengan aksen garis atas tipis (`border-t-2 border-t-sky-600`, `border-t-emerald-500`, `border-t-rose-500`) agar serasi dengan Dashboard.
   - **Unified Command Header & Deep-Link `?q=`:** Menyatu dengan tabel audit trail. Saat inisialisasi state `searchQuery`, baca parameter query `?q=` dari URL agar *deep-link* dari Modal Detail Pesanan langsung menyaring log untuk `order_code` terkait.
   - **Standarisasi Label Dropdown Filter Arah:** Seluruh opsi filter `direction` wajib menggunakan label manusiawi yang konsisten dengan `DirectionBadge` (bukan nilai `snake_case` mentah):
     - `inbound_doku` → `Inbound DOKU`
     - `outbound_n8n` → `Outbound n8n`
     - `inbound_callback` → `Inbound Callback`
     - `inbound_midtrans` → `Inbound Midtrans`
   - **HTTP Status Code Pill Semantik:** Tampilkan nilai `response_status` sebagai pill semantik dengan `tabular-nums`:
     - `2xx` (`200–299`): aksen emerald (`bg-emerald-50 text-emerald-700 border-emerald-200`)
     - `4xx` / `5xx` (`>= 400`): aksen rose (`bg-rose-50 text-rose-700 border-rose-200`)
     - `null`: aksen slate netral (`bg-slate-100 text-slate-500 border-slate-200`, mis. `—`)
   - **Left Status Accent Bar pada Baris Tabel:** Setiap baris memiliki penanda visual sisi kiri (`border-l-2 border-l-emerald-500` untuk `success`, `border-l-2 border-l-rose-500` untuk `failed`) agar kegagalan webhook langsung mencolok saat memindai daftar log.

### 4.4 Komponen Modular Admin (`resources/js/components/admin/`)
Untuk menjaga kode halaman tetap ringkas dan konsisten sesuai prinsip *reusable components* pada `.agents/rules/javamifi-antislop-ui.md`, seluruh elemen visual baru Fase 2 dipisahkan ke komponen TypeScript eksplisit di `resources/js/components/admin/` (melengkapi `live-sync-indicator.tsx` dari Fase 1):
- `resources/js/components/admin/initials-avatar.tsx`: Avatar lingkaran `h-8 w-8 rounded-full` yang mengekstrak 2 huruf inisial dari `customer_name`, digunakan ulang di `dashboard.tsx` dan `orders/index.tsx`.
- `resources/js/components/admin/product-type-tile.tsx`: Kotak ikon produk `h-10 w-10 rounded-xl` berbasis `ProductType` (`esim` → `Smartphone`, `pocket_wifi` → `Wifi`, `javasim` → `Cpu` dari Lucide React) dengan palet warna masing-masing pilar.
- `resources/js/components/admin/order-timeline-stepper.tsx`: *4-step horizontal visual timeline* untuk modal detail pesanan yang menerima data status dari `AdminOrderItem` (`payment_status`, `fulfillment_status`, `fulfillment_code`) dan ikut terbarui secara reaktif saat `usePoll(10000)` berjalan.

---

## Bab 5 — Peta File & Checklist QA

### File yang Terlibat (Seluruhnya Frontend — Nol Sentuhan Backend/Tests)
- `resources/js/app.tsx`
- `resources/js/pages/auth/login.tsx`
- `resources/js/layouts/admin-layout.tsx`
- `resources/js/components/admin/live-sync-indicator.tsx`
- `resources/js/components/admin/initials-avatar.tsx`
- `resources/js/components/admin/product-type-tile.tsx`
- `resources/js/components/admin/order-timeline-stepper.tsx`
- `resources/js/pages/admin/dashboard.tsx`
- `resources/js/pages/admin/products/index.tsx`
- `resources/js/pages/admin/orders/index.tsx`
- `resources/js/pages/admin/automation-logs/index.tsx`

### Checklist QA Visual

#### Fase 1 — Topbar-Only Workspace, Split Login & Live Polling *(Selesai)*
1. [x] Sidebar kiri pada Admin CMS benar-benar hilang; seluruh navigasi Admin berada di Topbar `#0C1E35`.
2. [x] Logo `/assets/image/javamifi-logo.png` tampil tajam di Topbar Admin maupun Panel Kiri Halaman Login.
3. [x] Halaman `/login` tampil modern 2 kolom (*Split-Screen*) di desktop dan tetap rapi di mobile (`375px`), serta login Fortify (`admin@javamifi.com` / `password`) tetap langsung mengarah ke `/admin/dashboard`.
4. [x] `usePoll(10000)` berjalan di `dashboard`, `orders`, dan `automation-logs` tanpa mengganggu interaksi modal/filter.
5. [x] `npm run types:check` dan `npm run build` lulus tanpa error.

#### Fase 2 — Elevasi Konten, Tabel & Visualisasi Admin CMS *(Selesai)*
6. [x] Kartu **Total Pendapatan (IDR)** di Dashboard tampil sebagai *Featured Navy Card* (`#0C1E35`) + *Operational Conversion & Fulfillment Progress Strip* tampil akurat (`tabular-nums`) dengan *guard division-by-zero* (mengembalikan `0%`, bukan `NaN%`, dan *clamp* `0–100%` saat `total_orders === 0` atau `paid_orders === 0`).
7. [x] Cross-navigation bekerja dua arah secara mulus via Wayfinder + query `?q=`: klik baris/kode di tabel *5 Pesanan Terbaru* Dashboard mengarah ke `/admin/orders?q={order_code}` dengan `searchQuery` terisi otomatis, dan tombol `Lihat {automation_logs_count} Log Webhook` di modal detail Pesanan mengarah ke `/admin/automation-logs?q={order_code}` dengan `searchQuery` terisi otomatis.
8. [x] Filter bar dan tabel pada `products`, `orders`, dan `automation-logs` menyatu dalam *Unified Table Card* serta memakai komponen modular `InitialsAvatar`, `ProductTypeTile`, dan `OrderTimelineStepper`.
9. [x] Halaman `orders` menampilkan **Quick-Filter Operasional** (`Semua`, `Menunggu Bayar`, `Perlu Perhatian`, `Selesai`) dengan *counter badge* `tabular-nums`, tombol *Quick Copy `order_code`* memakai `e.stopPropagation()` (tidak membuka modal), *Delivery Method Pill*, serta sub-label transparansi deposit `+ Deposit Rp 500.000` (`tabular-nums`) pada baris dengan `deposit_idr > 0`.
10. [x] *4-Step Visual Order Timeline Stepper* tampil di atas modal detail Pesanan dan ikut terbarui reaktif saat `usePoll(10000)` berjalan.
11. [x] Halaman `automation-logs` menampilkan label dropdown filter arah manusiawi konsisten dengan `DirectionBadge` (`Inbound DOKU`, `Outbound n8n`, `Inbound Callback`, `Inbound Midtrans`), **HTTP Status Code Pill** semantik (`2xx` emerald, `4xx/5xx` rose, `null` slate) dengan `tabular-nums`, serta *Left Status Accent Bar* pada setiap baris.
12. [x] `npm run types:check` dan `npm run build` kembali lulus bersih tanpa error.

# Blueprint Desain Storefront, Checkout & Tracking — JavaMifi Connect

Dokumen ini adalah panduan desain visual, pengalaman pengguna (UX), dan arsitektur antarmuka (*implementation-ready blueprint*) untuk seluruh halaman pelanggan **JavaMifi Connect** (Storefront, Checkout Terpisah, Lacak Pesanan, dan Status Pesanan).

Seluruh spesifikasi di sini dirancang selaras dengan:
- `docs/tentang_javamifi.md` (konteks bisnis & batas *Out of Scope*)
- `docs/arsitektur_awal_ai_rules.md` (stack Laravel 13 + Inertia v3 + React 19 + Tailwind CSS v4 + Wayfinder)
- `.agents/rules/javamifi-antislop-ui.md` (aturan desain **Anti-Slop** & konvensi folder *lowercase*)
- `database/seeders/ProductSeeder.php` (struktur data produk & `specs` JSONB)

---

## Bab 1 — Konsep Visual, Brand Direction & Motif Mancanegara

### 1.1 Arah Estetika
**Clean, Modern, Premium, dan Immersive bernuansa Global Travel Connectivity.**
Antarmuka memposisikan JavaMifi Connect layaknya portal konektivitas perjalanan internasional kelas flagship: lapang (*generous whitespace*), presisi seperti instrumen navigasi modern, kontras teks sangat mudah dibaca, dan transparan sejak awal terhadap harga maupun ketentuan deposit.

### 1.2 Motif Visual Mancanegara (*Immersive Travel* tanpa Klise AI)
Nuansa mancanegara dibangun secara elegan dan fungsional—bukan lewat ilustrasi ramai atau stok foto penuh teks:
1. **Kedalaman Biru Samudra (*Maritime Depth*):** Bagian Hero dan Footer menggunakan permukaan *Deep Maritime Navy* (`#0C1E35`) yang beralih halus menuju *Deep Ocean Blue* (`#0369A1`), merepresentasikan samudra lintas benua.
2. **Garis Koordinat & Rute Penerbangan SVG Halus:** Latar Hero dihiasi elemen `<svg>` vektor *inline* ber-opasitas sangat rendah (`opacity-[0.07]` hingga `opacity-[0.10]`) berbentuk garis lintang/bujur bola dunia dan lengkung rute antarbenua. Tidak mengganggu keterbacaan teks sedikit pun.
3. **Kode Destinasi Tipografis (Tanpa Emoji):** Penanda negara/kawasan pada kartu produk menggunakan kode ISO/wilayah yang rapi di dalam *chip* monospaced/bold (`JP`, `KR`, `SG/MY`, `EU`, `SA`, `GLOBAL`) disertai nama negara dan cakupan wilayah (*Single Country*, *Regional*, *Global*). **Dilarang keras menggunakan emoji bendera** agar tampilan konsisten lintas Windows/macOS/Android dan patuh aturan Anti-Slop.
4. **Kredibilitas Operator Lokal Asli:** Setiap kartu menampilkan jaringan operator lokal di negara tujuan langsung dari kolom `specs.network` (misalnya *SoftBank & KDDI*, *SK Telecom & KT*, *Singtel & Maxis*, *STC, Mobily & Zain*).

---

## Bab 2 — Design System & Tokens Lengkap (Tailwind CSS v4)

### 2.1 Palet Warna (Base Biru Samudra + Kombinasi Komplementer)

Kombinasi utama memadukan **Biru Samudra (*Ocean Blue*)** sebagai identitas inti, **Deep Maritime Navy** untuk kedalaman visual premium, **Clean Canvas** (`#FFFFFF` / `#F8FAFC`) untuk keterbacaan optimal, dan **Warm Sand / Compass Amber** sebagai aksen hangat komplementer yang alami dengan biru laut.

| Peran Token | Nama Warna | Hex | Kelas Tailwind v4 | Penggunaan Spesifik | Catatan Kontras |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Brand Primary** | Deep Ocean Blue | `#0369A1` | `bg-sky-700` / `text-sky-700` | Tombol CTA utama, tab kategori aktif, fokus ring | Kontras ≥ 5.9:1 dengan `#FFFFFF` (WCAG AA/AAA) |
| **Brand Interactive** | Travel Ocean Blue | `#0284C7` | `bg-sky-600` / `hover:bg-sky-600` | Hover CTA utama, link interaktif, ikon fitur utama | Kontras ≥ 4.5:1 dengan `#FFFFFF` |
| **Brand Accent Light** | Horizon Sky | `#0EA5E9` | `border-sky-500` / `ring-sky-500` | Focus ring input, aksen garis aktif di Hero gelap | Hanya untuk elemen non-teks / teks di atas `#0C1E35` |
| **Maritime Surface** | Deep Maritime Navy | `#0C1E35` | `bg-[#0C1E35]` | Latar Hero & Footer premium bernuansa samudra | Kontras > 14:1 dengan teks `#FFFFFF` / `#E0F2FE` |
| **Coastal Tint** | Coastal Mist | `#F0F9FF` | `bg-sky-50` | Latar badge `Java eSIM`, highlight kolom aktif, hover kartu lembut | Dipadukan dengan teks `#0369A1` (`text-sky-700`) |
| **Coastal Border** | Ice Wave | `#BAE6FD` | `border-sky-200` | Border halus badge `Java eSIM` dan info banner digital | Presisi, tidak mencolok |
| **Surface Utama** | Pure White | `#FFFFFF` | `bg-white` | Kartu produk, form checkout, navbar sticky, modal | Standar keterbacaan bersih |
| **Surface Sekunder** | Slate Canvas | `#F8FAFC` | `bg-slate-50` | Latar halaman utama di bawah Hero, section perbandingan | Pemisah halus antar section tanpa garis berat |
| **Border Presisi** | Crisp Slate | `#E2E8F0` | `border-slate-200` | Border 1px seluruh kartu, tabel, input, divider | Menggantikan bayangan tebal/neon |
| **Teks Utama** | Deep Slate | `#0F172A` | `text-slate-900` | Heading, judul kartu, harga utama, label form | Kontras > 15:1 di atas putih |
| **Teks Body** | Slate Body | `#334155` | `text-slate-700` | Paragraf deskripsi, isi spesifikasi, sel tabel | Nyaman dibaca untuk teks panjang |
| **Teks Sekunder** | Slate Muted | `#64748B` | `text-slate-500` | Caption, helper text, metadata kurs, placeholder | Tetap terbaca jelas (≥ 4.6:1 di atas putih) |
| **Komplementer Hangat** | Warm Sand / Amber | `#B45309` / `#FFFBEB` | `text-amber-700` / `bg-amber-50` / `border-amber-200` | Badge *Deposit Refundable Rp 500.000*, penanda unggulan, status `PENDING` / `WAITING` / `PROCESSING` | Memberi kehangatan visual penyeimbang biru samudra |
| **Status Sukses** | Emerald | `#047857` / `#ECFDF5` | `text-emerald-700` / `bg-emerald-50` / `border-emerald-200` | Status `PAID` / `FULFILLED`, badge `Tanpa Deposit` | Semantik tegas dan mudah dipindai |
| **Status Error** | Rose Red | `#BE123C` / `#FFF1F2` | `text-rose-700` / `bg-rose-50` / `border-rose-200` | Status `EXPIRED` / `FAILED`, pesan validasi error | Kontras tinggi tanpa menyilaukan |

> **Catatan Token CSS (`resources/css/app.css`):**
> Tetap manfaatkan setup Tailwind CSS v4 yang sudah ada di `resources/css/app.css` (font bawaan `Instrument Sans` dari `vite.config.ts`; direkomendasikan menambah bobot `700` di `vite.config.ts` agar heading tampil lebih tegas).

### 2.2 Skala Tipografi & Angka (`tabular-nums`)

| Elemen | Kelas Tailwind CSS v4 | Penggunaan |
| :--- | :--- | :--- |
| **Hero Display** | `text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.15]` | Headline utama Hero Storefront |
| **Section Heading (H2)** | `text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900` | Judul section Katalog, Perbandingan, Cara Kerja |
| **Card / Form Heading (H3)** | `text-lg font-semibold tracking-tight text-slate-900` | Nama produk di `ProductCard`, judul blok Checkout |
| **Body Lead** | `text-base sm:text-lg text-slate-600 leading-relaxed` | Subheadline Hero & deskripsi pengantar section |
| **Body Regular** | `text-sm text-slate-700 leading-relaxed` | Deskripsi produk, spesifikasi, isi perbandingan |
| **Label / Micro UI** | `text-xs font-medium tracking-wide uppercase` | Badge tipe produk, kode negara (`JP`, `EU`), label stepper |
| **Harga Utama** | `text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 tabular-nums` | Harga per hari di kartu, Total Bayar di Checkout |
| **Kode Pesanan / LPA** | `font-mono text-sm font-semibold tracking-wider tabular-nums` | `JM-20261208-8F3A9C`, kode LPA eSIM, kode *Airport Pickup* |

### 2.3 Spacing, Grid, Radius, Elevation & Micro-Interactions
- **Container Utama:** `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`
- **Jarak Vertikal Section:** `py-14 sm:py-16 lg:py-20`
- **Radius Konsisten:**
  - Kartu utama & panel: `rounded-2xl`
  - Tombol, input, tab pill: `rounded-xl`
  - Badge status & chip destinasi: `rounded-full` atau `rounded-lg`
- **Elevation (Anti-Slop):** Gunakan border presisi `border border-slate-200` + `shadow-xs` sebagai default. Saat hover pada `ProductCard`: `hover:border-sky-300 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200`.
- **Aksesibilitas Fokus:** Seluruh tombol, link, tab, dan input wajib memiliki `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2`.

### 2.4 Katalog Ikon Resmi (**Lucide React**)
Gunakan ukuran seragam (`w-4 h-4` untuk inline/badge/input, `w-5 h-5` untuk tombol/navbar/ikon fitur):
- **Brand & Global:** `Globe`, `Compass`, `MapPin`, `Plane`
- **Produk & Spesifikasi:** `Smartphone` (Java eSIM), `Wifi` (Pocket WiFi), `CreditCard` / `Cpu` (JavaSIM *Coming Soon*), `Signal` (Jaringan/Operator), `Users` (Max perangkat), `BatteryCharging` (Daya tahan baterai), `Zap` (Aktivasi instan)
- **Logistik & Pembayaran:** `Building2` (*Airport Pickup*), `Truck` (*Home Delivery*), `ShieldCheck` (Deposit *refundable* & Midtrans aman), `Receipt`, `Calendar`, `Clock`
- **Aksi & Navigasi:** `Search`, `SlidersHorizontal`, `RotateCcw` (*Reset Filter*), `ArrowRight`, `ArrowLeft`, `ChevronDown`, `Menu`, `X`, `Copy`, `Check`, `RefreshCw` (*Auto-polling*), `PackageSearch` (Lacak Pesanan)
- **Status & Alert:** `CheckCircle2`, `AlertCircle`, `Info`, `Loader2` (`animate-spin`)

### 2.5 Larangan Anti-Slop (Wajib Dipatuhi)
- **Dilarang** menggunakan gradasi ungu/indigo klise (`from-indigo-*`, `to-purple-*`, `via-violet-*`).
- **Dilarang** menggunakan *glassmorphism* dekoratif (`backdrop-blur-xl` pada kartu di atas pola ramai) atau bayangan neon.
- **Dilarang** menaruh emoji di judul, tombol, badge, bendera negara, maupun label navigasi.
- **Dilarang** membuat folder PascalCase (`Components/`, `Layouts/`, `Pages/`).

---

## Bab 3 — Blueprint Detail Halaman 1: Storefront (`/`)

### 3.1 Sticky Top Navbar (`StorefrontNavbar`)

**ASCII Wireframe (Desktop ≥ 1024px):**
```text
+---------------------------------------------------------------------------------------------------+
| [Globe] JavaMifi Connect   |  Destinasi   Bandingkan   Cara Kerja  | [IDR v] [Lacak Pesanan] Admin|
+---------------------------------------------------------------------------------------------------+
```

**ASCII Wireframe (Mobile < 768px):**
```text
+-------------------------------------------------------+
| [Globe] JavaMifi Connect      [IDR v]   [Menu / X]    |
+-------------------------------------------------------+
```

- **Styling:** `sticky top-0 z-40 h-16 bg-white/95 border-b border-slate-200` (tanpa blur berlebihan, bersih & tajam).
- **Elemen Kiri:** Link ke `/` (via Wayfinder) berisi ikon `Globe` di dalam kotak `w-9 h-9 rounded-xl bg-sky-700 text-white` + teks `JavaMifi` (`font-semibold text-slate-900`) dan `Connect` (`font-medium text-sky-700`).
- **Elemen Tengah (Desktop):** Anchor links `text-sm font-medium text-slate-600 hover:text-sky-700`:
  - `#katalog` — *Destinasi & Paket*
  - `#perbandingan` — *eSIM vs Pocket WiFi*
  - `#cara-kerja` — *Cara Kerja*
- **Elemen Kanan:**
  - `CurrencySwitcher`: Dropdown/segmented control (`IDR`, `USD`, `JPY`) dengan ikon `Globe` kecil. Jika `currency.is_fallback === true`, tampilkan indikator titik amber halus + tooltip *"Menggunakan kurs referensi statis"*.
  - Tombol sekunder **Lacak Pesanan** (`href="/track"` via Wayfinder): `inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 hover:border-sky-300 hover:text-sky-700`.
  - Tautan minimal **Admin** (`href="/login"` via Wayfinder): `text-sm font-medium text-slate-500 hover:text-slate-900`.

---

### 3.2 Immersive Global Travel Hero

**ASCII Wireframe (Desktop):**
```text
+===================================================================================================+
| [Subtle SVG World Latitude/Longitude & Flight Arcs - opacity 0.08]                                |
|                                                                                                   |
|   [Badge: Global Travel Connectivity • 200+ Negara & Destinasi]                                   |
|                                                                                                   |
|   Internet Luar Negeri Tanpa Ribet,                                                               |
|   Siap Terhubung Begitu Pesawat Mendarat.                                                         |
|                                                                                                   |
|   Pilih Java eSIM untuk aktivasi QR instan atau sewa Pocket WiFi Cloud SIM                        |
|   untuk keluarga & rombongan. Harga transparan, tanpa biaya tersembunyi.                          |
|                                                                                                   |
|   +---------------------------------------------------------------+  +-------------------------+  |
|   | [Search] Cari negara tujuan (Jepang, Korea, Eropa, Umrah...)  |  |  Jelajahi Paket [->]    |  |
|   +---------------------------------------------------------------+  +-------------------------+  |
|                                                                                                   |
|   Destinasi populer: [Jepang] [Korea Selatan] [Asia Tenggara] [Eropa] [Arab Saudi] [Global]       |
|                                                                                                   |
|   +---------------------------+  +---------------------------+  +-----------------------------+   |
|   | [Globe] 200+ Negara       |  | [Zap] Aktivasi & Pickup   |  | [Signal] Cloud SIM & 5G     |   |
|   | Jaringan operator lokal   |  | eSIM instan / Booth 24Jam |  | Hingga 16 perangkat         |   |
|   +---------------------------+  +---------------------------+  +-----------------------------+   |
+===================================================================================================+
```

- **Latar Hero:** `relative overflow-hidden bg-gradient-to-br from-[#0C1E35] via-[#0E3156] to-[#0369A1] text-white` (murni spektrum biru samudra—nol ungu/indigo).
- **Motif SVG Mancanegara:** Lapisan absolut `pointer-events-none inset-0 opacity-[0.08]` berisi kurva meridian/paralel dan 2–3 lengkung lintasan penerbangan dengan titik simpul destinasi (`stroke="#BAE6FD"`).
- **Interaksi Search Bar Hero:**
  - Mengetik di search bar Hero terhubung langsung dengan state `searchQuery` katalog.
  - Menekan `Enter` atau klik tombol **"Jelajahi Paket"** akan *smooth-scroll* ke `#katalog` dengan hasil sudah terfilter.
  - Klik salah satu **Quick Destination Chip** (*Jepang*, *Korea Selatan*, *Asia Tenggara*, *Eropa*, *Arab Saudi*, *Global*) mengisi `searchQuery`, mengatur tab ke `Semua Paket`, dan menggulir halus ke `#katalog`.
- **3 Trust Metrics (Bawah Hero):** 3 kartu/strip tipis `border border-white/15 bg-white/5 rounded-xl px-4 py-3.5` (minimalis, tanpa `backdrop-blur` berat) dengan angka `tabular-nums`.

---

### 3.3 Katalog Produk Interaktif (`#katalog`)

**ASCII Wireframe (Filter Bar & Grid 3 Kolom Desktop):**
```text
  Pilih Paket Konektivitas Anda                                         Menampilkan 8 dari 8 paket
  Filter berdasarkan jenis perangkat dan cakupan wilayah perjalanan.

  [ Semua Paket (8) ]  [ Pocket WiFi (4) ]  [ Java eSIM (4) ]  [ JavaSIM • Segera Hadir ]

  +------------------------------------------+   Wilayah: (Semua) (Single) (Regional) (Global)   [Reset]
  | [Search] Cari paket, negara, operator... |
  +------------------------------------------+

  +------------------------------+  +------------------------------+  +------------------------------+
  | [Java eSIM]      [Single|JP] |  | [Pocket WiFi]    [Single|JP] |  | [Pocket WiFi]   [Global|GLB] |
  |                              |  |                              |  |                              |
  | Java eSIM Jepang Unlimited   |  | Pocket WiFi 4G Jepang Unlim. |  | Pocket WiFi Ultra 5G Global  |
  | Koneksi internet cepat dan   |  | Modem portabel Cloud SIM 4G  |  | Solusi konektivitas lintas   |
  | stabil di seluruh Jepang...  |  | untuk keluarga & rombongan.. |  | benua di 200+ negara...      |
  |                              |  |                              |  |                              |
  | [Kuota: Unlimited FUP 2GB/h] |  | [Kuota: Unlimited Savvy]     |  | [Kuota: Unlimited Global 5G] |
  |                              |  |                              |  |                              |
  | [Signal] 4G LTE / 5G (Soft.. |  | [Signal] 4G LTE Cloud SIM    |  | [Signal] Ultra 5G (90+ Neg.. |
  | [Users]  1 Perangkat (eSIM)  |  | [Users]  Hingga 5 Perangkat  |  | [Users]  Hingga 16 Perangkat |
  | [Zap]    Instan via QR (LPA) |  | [Battery] Baterai 18 Jam     |  | [Battery] Baterai 15 Jam     |
  |------------------------------|  |------------------------------|  |------------------------------|
  | Mulai dari                   |  | Mulai dari                   |  | Mulai dari                   |
  | Rp 55.000 /hari              |  | Rp 65.000 /hari              |  | Rp 125.000 /hari             |
  | [Check] Tanpa Deposit        |  | [Shield] Deposit Rp 500.000* |  | [Shield] Deposit Rp 500.000* |
  |                              |  |                              |  |                              |
  | [    Pesan Sekarang   ->   ] |  | [    Pesan Sekarang   ->   ] |  | [    Pesan Sekarang   ->   ] |
  +------------------------------+  +------------------------------+  +------------------------------+
```

#### A. 4 Tab Kategori (Sesuai Situs Asli JavaMifi)
1. **`all` — Semua Paket** (menampilkan jumlah total produk aktif, mis. `8`)
2. **`pocket_wifi` — Pocket WiFi** (ikon `Wifi`, jumlah `4`)
3. **`esim` — Java eSIM** (ikon `Smartphone`, jumlah `4`)
4. **`javasim` — JavaSIM** (ikon `Cpu`, disertai pill kecil `Segera Hadir` berwarna `bg-amber-50 text-amber-700 border-amber-200`)

#### B. Filter Sekunder
- Input pencarian teks (`searchQuery`): memfilter berdasarkan `name`, `country`, `quota_label`, dan `specs.network` secara *case-insensitive*.
- Pill filter `region_scope`: `all` (*Semua Wilayah*), `single` (*Single Country*), `regional` (*Regional*), `global` (*Global*).
- Tombol **Reset Filter** (ikon `RotateCcw`) muncul otomatis saat salah satu filter aktif.

#### C. Anatomi `ProductCard` (Slot demi Slot)
1. **Header Kartu:**
   - Kiri: Badge tipe produk:
     - `esim`: `bg-sky-50 text-sky-700 border border-sky-200` + ikon `Smartphone` + teks `Java eSIM`.
     - `pocket_wifi`: `bg-slate-900 text-white` + ikon `Wifi` + teks `Pocket WiFi`.
   - Kanan: Pill cakupan + kode negara (`bg-slate-100 text-slate-700 text-xs font-medium`), misalnya `Single • JP`, `Regional • EU`, `Global • 200+`.
2. **Body Kartu:**
   - Nama paket (`text-lg font-semibold text-slate-900`).
   - Deskripsi singkat (`text-sm text-slate-600 line-clamp-2`).
   - Pill Kuota (`inline-flex items-center rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-800`): menampilkan `product.quota_label`.
   - 3 Baris Spesifikasi dari `product.specs` (JSONB):
     - Baris 1 (`Signal`): `specs.network`
     - Baris 2 (`Users`): `specs.max_devices === 1 ? '1 Perangkat (eSIM)' : 'Hingga ' + specs.max_devices + ' Perangkat'`
     - Baris 3: jika `specs.battery_hours` ada → ikon `BatteryCharging` + `'Baterai hingga ' + specs.battery_hours + ' jam'`; jika `null` (eSIM) → ikon `Zap` + `specs.activation`.
3. **Footer Kartu (`border-t border-slate-100 pt-4 mt-auto`):**
   - Label kecil `Mulai dari` (`text-xs text-slate-500`).
   - Harga per hari terkonversi sesuai `CurrencySwitcher` (`text-xl font-semibold text-slate-900 tabular-nums`) + suffix `/hari` (`text-sm font-normal text-slate-500`). Jika mata uang aktif `USD` atau `JPY`, tampilkan referensi kecil di bawahnya: `Setara Rp 55.000/hari` (`text-xs text-slate-500 tabular-nums`).
   - **Badge Transparansi Deposit (Wajib):**
     - `deposit_idr === 0` (`esim`): `text-emerald-700 bg-emerald-50 border-emerald-200` + ikon `CheckCircle2` + `Tanpa Deposit & Ongkir`.
     - `deposit_idr > 0` (`pocket_wifi`): `text-amber-700 bg-amber-50 border-amber-200` + ikon `ShieldCheck` + `Deposit Refundable Rp 500.000` (juga dikonversi ringan di tooltip/catatan jika kurs non-IDR).
   - **Tombol CTA:** Penuh (`w-full`) menuju `/checkout/{product.slug}` (via Wayfinder) dengan label `Pesan Sekarang` + ikon `ArrowRight` (`bg-sky-700 text-white hover:bg-sky-600 rounded-xl py-2.5 text-sm font-medium`).

#### D. Contoh Pemetaan Data Nyata dari `ProductSeeder.php`
1. **Kartu eSIM — `java-esim-jepang-unlimited`:**
   - Badge: `Java eSIM` | `Single • JP`
   - Kuota: `Unlimited FUP 2GB/hari`
   - Specs: `4G LTE / 5G (SoftBank & KDDI)` • `1 Perangkat (eSIM)` • `Instan via QR Code (LPA)`
   - Harga: `Rp 55.000 /hari` | Badge: `Tanpa Deposit & Ongkir`
2. **Kartu Pocket WiFi — `pocket-wifi-4g-jepang-unlimited`:**
   - Badge: `Pocket WiFi` | `Single • JP`
   - Kuota: `Unlimited Savvy`
   - Specs: `4G LTE Cloud SIM (Auto-Switch Operator)` • `Hingga 5 Perangkat` • `Baterai hingga 18 jam`
   - Harga: `Rp 65.000 /hari` | Badge: `Deposit Refundable Rp 500.000`

#### E. State Khusus Tab `JavaSIM (Segera Hadir)`
Saat tab `JavaSIM` diklik, grid produk digantikan oleh 1 kartu informasi terpusat (`max-w-2xl mx-auto rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 text-center`):
- Ikon `Cpu` di dalam lingkaran `w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 mx-auto`.
- Badge `Segera Hadir di Portal Online`.
- Judul: **JavaSIM (Physical SIM) Sedang Disiapkan untuk Pemesanan Online**.
- Deskripsi: *"Kartu SIM fisik prabayar internasional untuk perangkat non-eSIM segera tersedia. Untuk perjalanan Anda saat ini, nikmati aktivasi instan Java eSIM atau sewa Pocket WiFi untuk berbagi koneksi bersama rombongan."*
- 2 Tombol CTA: **Lihat Paket Java eSIM** (berpindah ke tab `esim`) dan **Lihat Pocket WiFi** (berpindah ke tab `pocket_wifi`).

---

### 3.4 Section Perbandingan Instan (`#perbandingan` — `ComparisonSection`)

Latar `bg-slate-50 border-y border-slate-200`. Menyajikan matriks bersih 2 kolom (atau tabel 3 kolom: *Aspek* | *Java eSIM* | *Pocket WiFi*) agar calon pelanggan langsung bisa memilih dalam < 10 detik:

| Aspek | Java eSIM *(Rekomendasi Solo Traveler)* | Pocket WiFi *(Rekomendasi Keluarga & Grup)* |
| :--- | :--- | :--- |
| **Perangkat & Koneksi** | 1 smartphone pendukung eSIM | Berbagi hingga **5–16 perangkat** sekaligus (HP, laptop, tablet) |
| **Cara Terima** | **Instan via Email** (Kode QR / LPA) setelah bayar | **Airport Pickup 24 Jam** (Soekarno-Hatta) atau **Kurir H-1** |
| **Deposit & Ongkir** | **Rp 0** (Tanpa deposit & tanpa logistik) | **Deposit Refundable Rp 500.000** (dikembalikan pasca-return) |
| **Pengisian Daya** | Tidak perlu perangkat tambahan | Baterai portabel tahan **14–20 jam** |
| **Pengembalian** | Tidak perlu pengembalian | Booth bandara, kurir, atau gerai mitra |

---

### 3.5 Section Cara Kerja (`#cara-kerja`), Trust Ekosistem & Footer

1. **Cara Kerja 3 Langkah (`bg-white`):**
   - `01` — **Pilih Destinasi & Paket:** Bandingkan paket `Java eSIM` dan `Pocket WiFi` sesuai negara tujuan dan durasi perjalanan Anda.
   - `02` — **Bayar Aman via Midtrans:** Selesaikan pembayaran lewat Virtual Account, QRIS, atau Kartu Kredit tanpa perlu membuat akun.
   - `03` — **Terima QR / Kode Pickup Otomatis:** Sistem otomatisasi mengirim kode aktivasi eSIM atau kode booking logistik ke email serta halaman tracking secara instan.
2. **Strip Kepercayaan Ekosistem (Copywriting Only — Patuh *Out of Scope*):**
   - 1 banner ringan `rounded-2xl border border-sky-200 bg-sky-50/70 p-6` menyebut secara ringkas dukungan *Travel Consultants 24/7* dan ekosistem digital *JavaConnect* sebagai jaminan layanan JavaMifi (tanpa tombol fitur live chat atau top-up backend).
3. **Footer Maritime (`bg-[#0C1E35] text-slate-300`):**
   - 3 kolom bersih: (1) Brand *JavaMifi Connect* + deskripsi singkat 200+ negara; (2) Akses Cepat (*Katalog Paket*, *Perbandingan*, *Lacak Pesanan `/track`*, *Portal Admin `/login`*); (3) Ringkasan Layanan (*Java eSIM*, *Pocket WiFi 4G & Ultra 5G*, *Airport Pickup Soekarno-Hatta 24 Jam*).

---

## Bab 4 — Blueprint Detail Halaman 2: Checkout Terpisah (`/checkout/{slug}`) *(Acuan Step 3)*

### 4.1 ASCII Wireframe (Desktop 12 Kolom: 7 Kiri + 5 Kanan Sticky)
```text
  [<- Kembali ke Katalog]

  Checkout Pemesanan
  Lengkapi data perjalanan Anda tanpa perlu login (Guest Checkout).

  +------------------------------------------------+   +------------------------------------+
  | 1. Data Pelanggan                              |   | Ringkasan Pesanan (Sticky)         |
  | Nama Lengkap      [__________________________] |   |                                    |
  | Email (E-Voucher) [__________________________] |   | [Pocket WiFi] [Single • JP]        |
  | Nomor WhatsApp    [__________________________] |   | Pocket WiFi 4G Jepang Unlimited    |
  |                                                |   | Kuota: Unlimited Savvy             |
  | 2. Detail Perjalanan                           |   |------------------------------------|
  | Tanggal Berangkat [ YYYY-MM-DD ]               |   | Harga/hari x 5 hari    Rp 325.000  |
  | Durasi (Hari)     [ - ]  5  [ + ]  (1-30 hari) |   | Deposit Refundable     Rp 500.000  |
  |                                                |   |------------------------------------|
  | 3. Metode Pengiriman / Aktivasi                |   | Total Bayar (IDR)      Rp 825.000  |
  | (jika pocket_wifi:)                            |   | Estimasi USD              ~$51.56  |
  | +--------------------+ +---------------------+ |   |                                    |
  | | (*) Airport Pickup | | ( ) Home Delivery   | |   | [Info: Deposit Rp 500.000 akan     |
  | | Booth Soetta 24Jam | | Kurir H-1 ke Alamat | |   | dikembalikan setelah return unit]  |
  | +--------------------+ +---------------------+ |   |                                    |
  | [Alamat Pengiriman — muncul jika Home Delivery]|   | [ Bayar Sekarang via Midtrans -> ] |
  |                                                |   | [Shield] Verifikasi Midtrans Snap  |
  +------------------------------------------------+   +------------------------------------+
```

### 4.2 Aturan Interaksi & Validasi Form Checkout
- **Field Data Pelanggan:** `customer_name` (wajib), `customer_email` (wajib, helper: *"Kode aktivasi & tautan tracking dikirim ke email ini"*), `customer_whatsapp` (wajib, format Indonesia `08...` / `628...`).
- **Field Perjalanan:** `departure_date` (wajib, `min` = hari ini), `duration_days` (integer `1`–`30` dengan tombol stepper `-` dan `+` agar nyaman di mobile).
- **Kondisional Berdasarkan `product.type`:**
  - **`esim`:** Sembunyikan pilihan logistik. Tampilkan banner tenang `bg-sky-50 border-sky-200 text-sky-900` dengan ikon `Zap`: *"Pengiriman Digital Instan — Profil eSIM (QR & kode LPA) akan dikirim otomatis ke email Anda segera setelah pembayaran terverifikasi."* (`delivery_method = 'digital'`).
  - **`pocket_wifi`:** Tampilkan 2 *radio card* interaktif:
    1. `airport_pickup` (*Airport Pickup — Booth Bandara Soekarno-Hatta 24 Jam*)
    2. `home_delivery` (*Home Delivery — Pengiriman Kurir H-1 ke Alamat Anda*)
    Field `delivery_address` (`textarea`, wajib) **hanya tampil** saat `home_delivery` dipilih.
- **Ringkasan Biaya Real-Time (Sisi Kanan Sticky `lg:sticky lg:top-24`):**
  - Seluruh kalkulasi tampilan mengikuti rumus terkunci `OrderPricingService`:
    - `subtotal = price_per_day_idr × duration_days`
    - `deposit = type === 'pocket_wifi' ? 500000 : 0`
    - `total = subtotal + deposit`
  - **Penting:** Kalkulasi frontend hanya untuk *live preview*; total final yang dikirim ke Midtrans tetap dihitung ulang oleh `OrderPricingService` di backend.
- **Alur Submit & Popup Midtrans Snap:**
  1. Klik **"Bayar Sekarang via Midtrans"** → tombol masuk *loading state* (`Loader2` + *disabled*, teks *"Menyiapkan pembayaran..."*).
  2. Frontend mengirim `POST /api/v1/checkout` → menerima `{ order_code, snap_token }`.
  3. Frontend memanggil `window.snap.pay(snap_token, { onSuccess, onPending, onError, onClose })`:
     - `onSuccess` / `onPending`: langsung redirect ke `/orders/{order_code}`.
     - `onError`: tampilkan banner error ramah dengan tombol coba lagi.
     - `onClose`: tampilkan informasi pesanan sudah tercatat dengan tautan langsung ke `/orders/{order_code}` bila ingin mengecek status.

---

## Bab 5 — Blueprint Detail Halaman 3 & 4: Lacak Pesanan (`/track`) & Detail Status (`/orders/{order_code}`) *(Acuan Step 3)*

### 5.1 Halaman Lacak Pesanan (`/track`)
```text
            +--------------------------------------------------+
            |                 [PackageSearch]                  |
            |              Lacak Status Pesanan                |
            | Masukkan kode pesanan yang dikirim saat checkout |
            | atau melalui email konfirmasi JavaMifi Connect.  |
            |                                                  |
            | Kode Pesanan                                     |
            | [ JM-20261208-8F3A9C                           ] |
            |                                                  |
            | [            Lacak Pesanan  ->                 ] |
            +--------------------------------------------------+
```
- Kartu terpusat (`max-w-lg mx-auto my-12 sm:my-20 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8`).
- Input `order_code` berformat `font-mono uppercase tracking-wider`.
- Jika kode tidak ditemukan, tampilkan *inline error banner* (`bg-rose-50 border-rose-200 text-rose-700`): *"Kode pesanan tidak ditemukan. Pastikan format kode sesuai (contoh: JM-20261208-8F3A9C)."*

### 5.2 Halaman Status & E-Voucher (`/orders/{order_code}`)
```text
  [<- Lacak Pesanan Lain]                                  [RefreshCw] Memantau otomatis...

  Pesanan JM-20261208-8F3A9C                      [StatusBadge: PAID] [StatusBadge: FULFILLED]

  +------------------------------------------------------------------------------------------+
  |  (1) Pembayaran Terverifikasi  ------>  (2) Otomatisasi n8n  ------>  (3) Siap Digunakan |
  +------------------------------------------------------------------------------------------+

  +-------------------------------------------+   +------------------------------------------+
  | Ringkasan Pesanan (Data Non-Sensitif)     |   | E-Voucher / Kode Fulfillment             |
  | Produk    : Java eSIM Jepang Unlimited    |   | (Hanya tampil saat PAID / FULFILLED)     |
  | Tipe      : Java eSIM (Single • Jepang)   |   |                                          |
  | Berangkat : 15 Des 2026 (5 Hari)          |   | Kode Aktivasi LPA:                       |
  | Metode    : Pengiriman Digital Instan     |   | [ LPA:1$rsp.javamifi.com$ACT-8F3A ] [Copy] |
  | Total     : Rp 275.000 (Deposit Rp 0)     |   | [ Kotak QR Aktivasi eSIM ]               |
  +-------------------------------------------+   +------------------------------------------+
```
- **Privasi Wajib:** Halaman ini hanya merender data publik/non-sensitif dari `GET /api/v1/orders/{code}/status`. **Dilarang** menampilkan `customer_email`, `customer_whatsapp`, atau `delivery_address` mentah.
- **Auto-Polling:** Melakukan polling ke `GET /api/v1/orders/{code}/status` tiap 4 detik selama `payment_status === 'PENDING'` atau `fulfillment_status` masih `WAITING` / `PROCESSING`, dan **berhenti otomatis** saat status mencapai `FULFILLED`, `EXPIRED`, atau `FAILED`.
- **Blok Fulfillment Kondisional:**
  - Saat `payment_status === 'PENDING'`: tampilkan kartu info amber *"Menunggu konfirmasi pembayaran dari Midtrans..."*.
  - Saat `PAID` tetapi `fulfillment_status` masih `WAITING`/`PROCESSING`: tampilkan kartu info biru dengan spinner *"Pembayaran diterima! Sistem otomatisasi sedang menyiapkan kode aktivasi / booking Anda..."*.
  - Saat `FULFILLED`:
    - **`esim`:** Kartu E-Voucher berisi string kode LPA (`fulfillment_code`) dengan tombol **Salin Kode** (`Copy` → `Check`), tampilan kode QR yang siap dipindai, dan panduan aktivasi 3 langkah singkat.
    - **`pocket_wifi`:** Kartu Booking Logistik berisi kode *Airport Pickup* / nomor resi (`fulfillment_code`) dengan tombol **Salin Kode**, lokasi/instruksi pengambilan, serta ringkasan kebijakan pengembalian deposit Rp 500.000.

---

## Bab 6 — Matriks UI States, Aksesibilitas & Responsivitas

### 6.1 Matriks State Wajib

| Komponen / Area | Loading State | Empty / Coming Soon State | Error / Fallback State |
| :--- | :--- | :--- | :--- |
| **Katalog Produk** | Grid 3 kartu skeleton (`animate-pulse`) dengan proporsi identik `ProductCard` | Filter kosong: ikon `Search`, pesan *"Tidak ada paket yang cocok dengan filter Anda"*, + tombol **Reset Filter**. Tab `JavaSIM`: kartu *Coming Soon* + 2 CTA | Banner error `bg-rose-50 border-rose-200` + tombol muat ulang |
| **`CurrencySwitcher`** | Disabled singkat saat ganti kurs | Tidak berlaku (selalu minimal `IDR`) | Jika `is_fallback === true`, tampilkan indikator amber halus *"Kurs referensi statis"* tanpa memblokir transaksi |
| **Form Checkout** | Tombol submit `disabled` + `Loader2 animate-spin` + input terkunci saat request | Tidak berlaku | Error validasi field-level (`text-xs text-rose-600`) di bawah tiap input + banner error global bila API/Snap gagal |
| **Halaman Tracking** | Skeleton stepper & kartu ringkasan pada muatan awal; badge *polling* halus saat memperbarui | Kode tidak ditemukan → pesan ramah + link kembali ke `/track` | Jika polling gagal sementara (network error), tampilkan pesan ringan *"Gagal menyegarkan status, mencoba lagi..."* tanpa menghapus data yang sudah tampil |

### 6.2 Aturan Breakpoint Responsif
- **Mobile (`< 640px`):** Navbar ringkas + menu drawer; Hero stacked 1 kolom; Tab kategori *horizontal scroll* bersih (`overflow-x-auto no-scrollbar`); Katalog **1 kolom**; Checkout stacked (Ringkasan pesanan tampil rapi di bawah/atas tombol bayar).
- **Tablet (`640px`–`1023px`):** Katalog **2 kolom** (`sm:grid-cols-2`); Perbandingan 2 kolom berdampingan.
- **Desktop (`≥ 1024px`):** Katalog **3 kolom** (`lg:grid-cols-3 gap-6`); Checkout 2 kolom asimetris (`lg:grid-cols-12`, form `lg:col-span-7`, ringkasan sticky `lg:col-span-5`).

---

## Bab 7 — Arsitektur File Frontend & Kontrak TypeScript + Wayfinder

### 7.1 Pohon Direktori Wajib (Lowercase Starter Kit)
```text
resources/js/
├── types/
│   └── storefront.ts                      # Interface Product, Currency, Checkout, OrderStatus
├── layouts/
│   └── guest-layout.tsx                   # Wrapper Storefront (StorefrontNavbar + main + StorefrontFooter)
├── components/
│   └── storefront/
│       ├── storefront-navbar.tsx          # Sticky navbar + CurrencySwitcher + mobile drawer
│       ├── storefront-footer.tsx          # Footer Deep Maritime Navy
│       ├── currency-switcher.tsx          # Switcher IDR / USD / JPY + indikator fallback
│       ├── product-card.tsx               # Kartu produk dengan specs JSONB & transparansi deposit
│       ├── comparison-section.tsx         # Matriks perbandingan Java eSIM vs Pocket WiFi
│       └── status-badge.tsx               # Badge semantik PAID/FULFILLED/PENDING/EXPIRED/FAILED
└── pages/
    └── storefront/
        ├── index.tsx                      # Halaman Storefront utama (/) — Step 2
        ├── checkout.tsx                   # Halaman Checkout terpisah (/checkout/{slug}) — Step 3
        ├── track.tsx                      # Halaman Lacak Pesanan (/track) — Step 3
        └── order-status.tsx               # Halaman Status & E-Voucher (/orders/{order_code}) — Step 3
```

### 7.2 Kontrak TypeScript Inti (`resources/js/types/storefront.ts`)
```ts
export type ProductType = 'esim' | 'pocket_wifi';
export type RegionScope = 'single' | 'regional' | 'global';
export type CurrencyCode = 'IDR' | 'USD' | 'JPY';
export type DeliveryMethod = 'digital' | 'airport_pickup' | 'home_delivery';
export type PaymentStatus = 'PENDING' | 'PAID' | 'EXPIRED' | 'FAILED';
export type FulfillmentStatus = 'WAITING' | 'PROCESSING' | 'FULFILLED' | 'FAILED';

export interface ProductSpecs {
    network?: string;
    max_devices?: number;
    battery_hours?: number | null;
    activation?: string;
    fup_policy?: string;
}

export interface ProductItem {
    id: number;
    name: string;
    slug: string;
    type: ProductType;
    country: string;
    region_scope: RegionScope;
    quota_label: string;
    price_per_day_idr: number;
    deposit_idr: number;
    description: string;
    specs: ProductSpecs | null;
    is_active: boolean;
}

export interface CurrencyRatesPayload {
    base: 'IDR';
    rates: Record<CurrencyCode, number>;
    is_fallback: boolean;
    updated_at: string;
}

export interface StorefrontIndexProps {
    products: ProductItem[];
    currency: CurrencyRatesPayload;
}

export interface CheckoutPageProps {
    product: ProductItem;
    currency: CurrencyRatesPayload;
    midtransClientKey: string;
    midtransSnapScriptUrl: string;
}

export interface OrderStatusPayload {
    order_code: string;
    product_name: string;
    product_type: ProductType;
    country: string;
    departure_date: string;
    duration_days: number;
    delivery_method: DeliveryMethod;
    subtotal_idr: number;
    deposit_idr: number;
    total_idr: number;
    payment_status: PaymentStatus;
    fulfillment_status: FulfillmentStatus;
    fulfillment_code: string | null;
    paid_at: string | null;
}
```

### 7.3 Pemetaan Route Inertia & Laravel Wayfinder
Seluruh tautan navigasi wajib menggunakan fungsi hasil generate **Laravel Wayfinder** (`@/actions/...` atau `@/routes/...`), bukan URL *hardcoded*:
- `GET /` → `StorefrontController@index` (`name: 'home'`) — **Step 2**
- `GET /checkout/{product:slug}` → `StorefrontController@checkout` (`name: 'storefront.checkout'`) — **Step 3**
- `GET /track` → `StorefrontController@track` (`name: 'storefront.track'`) — **Step 3**
- `GET /orders/{order_code}` → `StorefrontController@orderStatus` (`name: 'storefront.orders.show'`) — **Step 3**
- `GET /login` → route Fortify (`name: 'login'`)

---

## Checklist QA Visual & Anti-Slop (Sebelum Menandai Step 2 & Step 3 Selesai)
1. [ ] Palet warna murni **Biru Samudra** (`#0369A1` / `#0284C7`), **Deep Maritime Navy** (`#0C1E35`), **Clean Canvas**, dan aksen hangat **Warm Sand** (`#D97706`) — nol gradasi ungu/indigo klise.
2. [ ] Nol emoji di seluruh UI (termasuk tanpa emoji bendera); semua ikon memakai **Lucide React** ukuran konsisten.
3. [ ] Seluruh angka harga, kurs, durasi hari, dan kode pesanan memakai `tabular-nums`.
4. [ ] 4 tab kategori (`Semua Paket`, `Pocket WiFi`, `Java eSIM`, `JavaSIM — Segera Hadir`) berfungsi mulus termasuk *Coming Soon state* `JavaSIM`.
5. [ ] `CurrencySwitcher` mengonversi seluruh harga di kartu secara instan (`IDR` / `USD` / `JPY`) dan menampilkan indikator bila *fallback rate* aktif.
6. [ ] Transparansi deposit (`Tanpa Deposit` vs `Deposit Refundable Rp 500.000`) terlihat jelas di kartu produk maupun halaman checkout.
7. [ ] *Empty state* filter menampilkan tombol **Reset Filter** yang mengembalikan semua produk.
8. [ ] Seluruh file React berada di folder **lowercase** (`resources/js/components/`, `layouts/`, `pages/`) dan navigasi memakai **Wayfinder**.
9. [ ] Responsif tanpa *horizontal overflow* pada layar 375px (mobile), 768px (tablet), dan 1440px (desktop).
10. [ ] `npm run types:check` (`tsc --noEmit`) dan `npm run build` lulus tanpa error.

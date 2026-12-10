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

## Bab 4 — Live Auto-Refresh & Polish 4 Halaman Admin

1. **Live Auto-Polling (`usePoll` dari `@inertiajs/react`):**
   - Terapkan `usePoll(10000)` pada:
     - `resources/js/pages/admin/dashboard.tsx` (metrik & 5 pesanan terbaru)
     - `resources/js/pages/admin/orders/index.tsx` (daftar pesanan; modal detail membaca data terbaru secara reaktif)
     - `resources/js/pages/admin/automation-logs/index.tsx` (daftar log & metrik)
   - Tampilkan indikator status tenang di header/subtitle atau di samping filter: titik hijau berdenyut halus + teks `Sinkronisasi Otomatis (10 dtk)`.
2. **Polish Visual Halaman Admin:**
   - **Dashboard (`admin/dashboard.tsx`):** 4 Kartu KPI bersih dengan garis aksen atas tipis (`border-t-2 border-t-sky-600` / `emerald-500` / `amber-400`), angka `tabular-nums` tegas, serta *Quick Overview Cards* untuk Katalog Produk & Status Pemrosesan.
   - **Produk (`admin/products/index.tsx`):** Segmented filter tab di atas tabel (`Semua`, `Pocket WiFi`, `Java eSIM`, `JavaSIM`, `Aktif`, `Nonaktif`), tabel bersih dengan header `bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500`.
   - **Pesanan (`admin/orders/index.tsx`):** Filter bar menyatu (*Command Bar* ringan), tabel lebar penuh tanpa himpitan sidebar, dan modal detail pesanan yang lega.
   - **Log Otomatisasi (`admin/automation-logs/index.tsx`):** 3 kartu metrik ringkas + filter `direction` / `status` + JSONB Payload Inspector.

---

## Bab 5 — Peta File & Checklist QA

### File yang Terlibat (Seluruhnya Frontend — Nol Sentuhan Backend/Tests)
- `resources/js/pages/auth/login.tsx`
- `resources/js/layouts/admin-layout.tsx`
- `resources/js/pages/admin/dashboard.tsx`
- `resources/js/pages/admin/products/index.tsx`
- `resources/js/pages/admin/orders/index.tsx`
- `resources/js/pages/admin/automation-logs/index.tsx`

### Checklist QA Visual
1. [ ] Sidebar kiri pada Admin CMS benar-benar hilang; seluruh navigasi Admin berada di Topbar `#0C1E35`.
2. [ ] Logo `/assets/image/javamifi-logo.png` tampil tajam di Topbar Admin maupun Panel Kiri Halaman Login.
3. [ ] Halaman `/login` tampil modern 2 kolom (*Split-Screen*) di desktop dan tetap rapi di mobile (`375px`), serta login Fortify (`admin@javamifi.com` / `password`) tetap langsung mengarah ke `/admin/dashboard`.
4. [ ] `usePoll(10000)` berjalan di `dashboard`, `orders`, dan `automation-logs` tanpa mengganggu interaksi modal/filter.
5. [ ] `npm run types:check` dan `npm run build` lulus tanpa error.

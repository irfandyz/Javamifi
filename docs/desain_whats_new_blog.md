# Blueprint Fitur "What's New" (Blog & Editorial CMS) — JavaMifi Connect

Dokumen ini adalah spesifikasi arsitektur, skema database, desain UI/UX, dan rencana implementasi (*implementation-ready blueprint*) untuk fitur **What's New (Blog CMS)** pada **JavaMifi Connect** (Storefront Slider + Halaman Detail Artikel Dinamis + Admin CMS).

Acuan wajib yang dipatuhi:
- `.agents/rules/javamifi-antislop-ui.md` (Anti-Slop, folder *lowercase*, **Wayfinder**, `tabular-nums`, Lucide React, nol emoji)
- `.agents/rules/javamifi-architecture.md` (*Thin Controller*, `FormRequest` terpisah, PostgreSQL, Fortify Auth + middleware `admin`)

---

## Bab 1 — Tujuan, Prinsip & Batas Ruang Lingkup

### 1.1 Tujuan Fitur
1. **Storefront Beranda:** Menambahkan section **What's New** tepat setelah **Alur Pemesanan** (`<OrderFlowSection />`) berupa **1 baris horizontal infinite-looping slider** yang menampilkan artikel, panduan perjalanan, dan pengumuman terbaru JavaMifi.
2. **Halaman Detail Artikel (`/whats-new/{slug}`):** Menampilkan isi artikel secara lengkap dengan **3 pilihan layout dinamis** (penempatan gambar & teks) sesuai pengaturan Admin CMS.
3. **Admin CMS (`/admin/articles/*`):** Menyediakan CRUD artikel lengkap (judul, kategori, ringkasan, isi, upload gambar / URL cover, pemilih layout visual, serta status `Published` / `Draft`).

### 1.2 Prinsip Teknis & Anti Over-Engineering
- **Nol Library Slider Tambahan:** Infinite-loop slider dibangun murni menggunakan React state + CSS/Tailwind transitions (0 KB dependency tambahan, responsif 1 kartu di mobile / 2 di tablet / 3 di desktop, tombol `Prev / Next`, *auto-slide* halus, dan *pause on hover*).
- **Anti-XSS Tanpa Rich Text Editor Berat:** Isi artikel ditulis dalam format teks terstruktur (paragraf dipisahkan baris kosong `\n\n`, subjudul diawali `## `, poin diawali `- `) dan di-render aman sebagai elemen React murni — **dilarang** memakai `dangerouslySetInnerHTML`.
- **Zero-Friction Media untuk Demo & Reviewer:** Mendukung **upload file gambar** (`storage/app/public/articles`) **sekaligus URL gambar / fallback visual editorial** sehingga artikel hasil `ArticleSeeder` langsung tampil rapi tanpa gambar broken (`404`) saat `php artisan migrate --seed`.

---

## Bab 2 — Skema Database PostgreSQL & Model

### 2.1 Tabel `articles`
| Kolom | Tipe PostgreSQL | Aturan & Keterangan |
| :--- | :--- | :--- |
| `id` | `bigIncrements` | Primary key |
| `title` | `string(180)` | Judul artikel |
| `slug` | `string(200)` | `unique`, otomatis dari `title` jika dikosongkan |
| `category` | `string(60)` | Kategori singkat (mis. `Panduan Travel`, `Tips eSIM`, `Info Bandara`, `Promo`) |
| `excerpt` | `string(320)` | Ringkasan singkat 1–2 kalimat untuk kartu slider & meta |
| `content` | `text` | Isi lengkap artikel (format paragraf, `## ` subjudul, `- ` poin) |
| `cover_image` | `string(500)`, `nullable` | Path relatif storage (`articles/...`) atau URL `https://...` |
| `layout` | `string(30)`, default `'hero_top'` | Salah satu dari: `hero_top` \| `split_left` \| `split_right` |
| `is_published` | `boolean`, default `true` | Status publikasi (`true` = tampil di Storefront, `false` = Draft) |
| `published_at` | `timestamp`, `nullable` | Otomatis terisi saat pertama kali dipublikasikan |
| `created_at` / `updated_at` | `timestamps` | Standar Laravel |

### 2.2 Model `App\Models\Article`
- **`casts()`:** `is_published => 'boolean'`, `published_at => 'datetime'`.
- **Konstanta Layout:** `LAYOUT_HERO_TOP = 'hero_top'`, `LAYOUT_SPLIT_LEFT = 'split_left'`, `LAYOUT_SPLIT_RIGHT = 'split_right'`, `LAYOUTS = [...]`.
- **Scope:** `scopePublished(Builder $query)` → `where('is_published', true)->orderByDesc('published_at')->orderByDesc('id')`.
- **Helper URL Gambar (`resolveCoverImageUrl(): ?string`):**
  - Jika `cover_image` kosong → `null`.
  - Jika diawali `http://`, `https://`, atau `/` → kembalikan langsung.
  - Selain itu → kembalikan `Storage::disk('public')->url($this->cover_image)`.

### 2.3 Seeder (`Database\Seeders\ArticleSeeder`)
Dipanggil di `DatabaseSeeder::run()`, membuat **5 artikel autentik JavaMifi** dengan variasi ketiga layout (`hero_top`, `split_left`, `split_right`) agar infinite-loop slider langsung hidup saat fresh install:
1. *Panduan Aktivasi Java eSIM Kurang dari 1 Menit Sebelum Mendarat* (`Tips eSIM`, `hero_top`)
2. *Lokasi Booth 24 Jam JavaMifi di Terminal 2 & 3 Bandara Soekarno-Hatta* (`Info Bandara`, `split_left`)
3. *Pocket WiFi 5G vs Java eSIM: Mana yang Lebih Hemat untuk Liburan Keluarga ke Jepang?* (`Panduan Travel`, `split_right`)
4. *Tips Menjaga Koneksi Stabil Saat Perjalanan Lintas Negara Eropa* (`Panduan Travel`, `hero_top`)
5. *Mengenal JavaSIM Prabayar: Solusi Praktis untuk Ponsel Non-eSIM* (`Produk & Fitur`, `split_left`)

---

## Bab 3 — Routing, Controller & Validasi (`FormRequest`)

### 3.1 Route Web (`routes/web.php`)
- **Publik (Storefront):**
  - `GET /` (`home`) — `StorefrontController::index()` juga mengirimkan props `articles` (maksimal 12 artikel `published` terbaru).
  - `GET /whats-new/{article:slug}` (`storefront.articles.show`) — `StorefrontController::articleShow(Article $article)` menampilkan halaman detail artikel (kembalikan `404` jika `! $article->is_published` dan pengunjung bukan admin) beserta `relatedArticles` (3 artikel published lain).
- **Admin CMS** (dalam grup `middleware(['auth', 'verified', 'admin'])->prefix('admin')->name('admin.')`):
  - `GET /admin/articles` → `AdminArticleController@index` (`admin.articles.index`)
  - `GET /admin/articles/create` → `AdminArticleController@create` (`admin.articles.create`) *(wajib sebelum `{article}`)*
  - `POST /admin/articles` → `AdminArticleController@store` (`admin.articles.store`)
  - `GET /admin/articles/{article}/edit` → `AdminArticleController@edit` (`admin.articles.edit`)
  - `PUT /admin/articles/{article}` → `AdminArticleController@update` (`admin.articles.update`) *(catatan: pada form upload file Inertia, gunakan `router.post` / `useForm` dengan `_method: 'put'` agar multipart file upload terbaca penuh di PHP)*
  - `PATCH /admin/articles/{article}/toggle` → `AdminArticleController@toggle` (`admin.articles.toggle`)
  - `DELETE /admin/articles/{article}` → `AdminArticleController@destroy` (`admin.articles.destroy`)

### 3.2 Validasi (`StoreArticleRequest` & `UpdateArticleRequest`)
- `title`: `required|string|max:180`
- `slug`: `nullable|string|max:200|regex:/^[a-z0-9-]+$/` (unik pada tabel `articles`, abaikan ID sendiri saat update; auto-generate unik jika kosong)
- `category`: `required|string|max:60`
- `excerpt`: `required|string|max:320`
- `content`: `required|string|min:20`
- `layout`: `required|in:hero_top,split_left,split_right`
- `cover_image_file`: `nullable|image|mimes:jpg,jpeg,png,webp|max:2048`
- `cover_image_url`: `nullable|string|max:500` (validasi URL `https://` / `http://` atau path lokal `/assets/...`)
- `remove_cover_image`: `nullable|boolean`
- `is_published`: `required|boolean`

### 3.3 Penanganan File Upload (`AdminArticleController`)
- Jika `cover_image_file` diunggah → simpan ke `Storage::disk('public')->putFile('articles', $file)` dan hapus file lama jika sebelumnya merupakan file lokal di `articles/`.
- Jika `remove_cover_image === true` → hapus file lokal lama dan set `cover_image = null`.
- Jika `cover_image_url` diisi tanpa file baru → simpan URL tersebut.
- Saat `destroy()` → hapus file lokal di `storage/app/public/articles` jika ada, lalu hapus record.
- Pastikan `php artisan storage:link` didokumentasikan di `README.md`.

---

## Bab 4 — Blueprint Admin CMS (`What's New`)

### 4.1 Navigasi Topbar (`resources/js/layouts/admin-layout.tsx`)
Tambahkan menu ke-5 pada *Floating Segmented Navigation Pill* di Topbar `#0C1E35` menggunakan Wayfinder:
1. `Dashboard` (`LayoutDashboard`)
2. `Produk` (`Package`)
3. `Pesanan` (`ShoppingBag`)
4. **`What's New`** (`Newspaper`) → `admin.articles.index`
5. `Log Otomatisasi` (`Activity`)

### 4.2 Halaman Daftar Artikel (`resources/js/pages/admin/articles/index.tsx`)
Mengikuti standar **Unified Table Card + Compact Elegant Density + TablePagination**:
- **Header Actions:** Tombol `Tulis Artikel` (`bg-[#0C1E35] hover:bg-sky-700 text-white`) menuju `admin.articles.create` via Wayfinder.
- **Unified Command Header:** Segmented filter (`Semua`, `Published`, `Draft`) dengan *counter badge* `tabular-nums` + input pencarian (`h-8 text-xs`) + tombol `Reset Filter` inline.
- **Kolom Tabel (`px-4 py-2.5 text-[13px]`):**
  1. `Artikel` — Thumbnail mini `h-9 w-14 rounded-lg object-cover` (atau placeholder ikon `Newspaper`) + Judul + Kategori + Slug.
  2. `Layout` — Badge pill rapi (`Cover Atas` / `Gambar Kiri` / `Gambar Kanan`).
  3. `Status` — Badge semantik (`Published` emerald / `Draft` amber).
  4. `Tanggal` — Tanggal publikasi (`tabular-nums`).
  5. `Aksi` — Tombol `Lihat` (buka `/whats-new/{slug}` tab baru jika published), `Edit` (`admin.articles.edit`), `Publish / Draft` (`toggle`), dan `Hapus` (modal konfirmasi).
- **Footer:** `<TablePagination itemLabel="artikel" />`.

### 4.3 Halaman Khusus Create & Edit (`create.tsx`, `edit.tsx`, `components/admin/article-form.tsx`)
Mengikuti pola **2 Kolom** yang sama dengan `ProductForm`:
- **Kolom Kiri (`lg:col-span-8 space-y-5`):**
  1. **Kartu 1 — Informasi Artikel:** Judul, Slug (opsional/otomatis), Kategori (pilihan cepat + input bebas), Ringkasan (`excerpt`), dan checkbox status `Publikasikan Sekarang`.
  2. **Kartu 2 — Gambar Cover:** Upload file gambar (*drag/select* dengan preview langsung + tombol Hapus Gambar) **atau** input URL gambar eksternal.
  3. **Kartu 3 — Pengaturan Layout Halaman Detail (Visual Picker 3 Kartu):**
     Admin memilih salah satu dari 3 kartu visual miniatur interaktif:
     - **`Cover di Atas` (`hero_top`):** Mini wireframe kotak gambar lebar di atas + garis teks di bawah.
     - **`Gambar Kiri` (`split_left`):** Mini wireframe kotak gambar kiri + garis teks kanan.
     - **`Gambar Kanan` (`split_right`):** Mini wireframe garis teks kiri + kotak gambar kanan.
  4. **Kartu 4 — Isi Artikel:** Textarea lega dengan petunjuk format ringan (`## Subjudul`, `- Poin daftar`, baris kosong untuk paragraf baru).
- **Kolom Kanan (`lg:col-span-4 lg:sticky lg:top-24 space-y-4`):**
  1. **Live Mini Preview:** Menampilkan pratinjau struktur layout yang dipilih + judul + gambar cover + badge kategori secara real-time.
  2. **Panel Aksi Simpan & Batal:** Tombol submit utama + `<Spinner />` saat `processing`, tombol `Batal` menuju `admin.articles.index`.

---

## Bab 5 — Blueprint Storefront (Slider Beranda & Halaman Detail)

### 5.1 Section "What's New" di Beranda (`resources/js/components/storefront/whats-new-section.tsx`)
Diletakkan di `resources/js/pages/storefront/index.tsx` **tepat setelah `<OrderFlowSection />`**:

```text
+---------------------------------------------------------------------------------------------+
|  --- WHAT'S NEW                                                                             |
|  Berita, Panduan & Promo Terbaru                                     [ < ]   [ > ]          |
|  Tips perjalanan, panduan aktivasi eSIM, dan update layanan JavaMifi.                       |
|                                                                                             |
|  +-------------------------+   +-------------------------+   +-------------------------+    |
|  | [ Cover Image 16:10 ]   |   | [ Cover Image 16:10 ]   |   | [ Cover Image 16:10 ]   |    |
|  | [Tips eSIM] • 10 Des    |   | [Info Bandara] • 08 Des |   | [Panduan] • 05 Des      |    |
|  | Judul Artikel 1 (2 ln)  |   | Judul Artikel 2 (2 ln)  |   | Judul Artikel 3 (2 ln)  |    |
|  | Excerpt singkat 2 baris |   | Excerpt singkat 2 baris |   | Excerpt singkat 2 baris |    |
|  | Baca Selengkapnya ->    |   | Baca Selengkapnya ->    |   | Baca Selengkapnya ->    |    |
|  +-------------------------+   +-------------------------+   +-------------------------+    |
|                                     (o)  o  o  o  o                                         |
+---------------------------------------------------------------------------------------------+
```

- **Mekanisme Infinite-Looping Slider (Pure React + Tailwind):**
  - Menampilkan **1 baris horizontal** (3 kartu di desktop `lg`, 2 kartu di tablet `sm`, 1 kartu di mobile).
  - Saat mencapai kartu terakhir, klik **Next** atau *auto-slide* (tiap `4500ms`) **otomatis looping mulus kembali ke kartu pertama** (dan klik **Prev** dari kartu pertama looping ke kartu terakhir).
  - **Pause on Hover / Focus:** *Auto-slide* berhenti saat kursor berada di atas slider atau saat fokus keyboard aktif, dan menghormati `prefers-reduced-motion`.
  - Jika jumlah artikel `published === 0`, section tidak dirender (bersih tanpa blok kosong).
- **Desain Kartu Artikel (Clean & Anti-Slop):**
  - Surface `#FFFFFF`, `rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:-translate-y-1 hover:border-sky-300 hover:shadow-lg transition-all`.
  - Cover gambar rasio `aspect-[16/10]`: jika `cover_image_url` tersedia, tampilkan `<img>` dengan efek zoom halus `group-hover:scale-[1.03]`; jika kosong, tampilkan *editorial graphic fallback* khas JavaMifi (`#0C1E35` / `#009FE3` + ikon kategori, tanpa gambar pecah).
  - Klik kartu atau `Baca Selengkapnya ->` menuju `/whats-new/{slug}` via Wayfinder `storefront.articles.show`.

### 5.2 Halaman Detail Artikel (`resources/js/pages/storefront/article-show.tsx`)
Merender 3 layout secara dinamis sesuai `article.layout`:

1. **Layout `hero_top` (Cover Penuh di Atas):**
   ```text
   [ <- Kembali ke Beranda ]
   [Badge Kategori] • [Tanggal Terbit]
   JUDUL ARTIKEL (Sora Bold, max-w-3xl)
   Ringkasan singkat...
   +-------------------------------------------------------+
   |              Cover Image Lebar (aspect 16:9)          |
   +-------------------------------------------------------+
   Isi artikel bersih (max-w-3xl, line-height lega)...
   ```
2. **Layout `split_left` (Gambar Kiri, Teks Kanan):**
   ```text
   [ <- Kembali ke Beranda ]
   +---------------------------+  [Badge Kategori] • [Tanggal]
   |                           |  JUDUL ARTIKEL
   |   Cover Image (Sticky)    |  Ringkasan singkat...
   |                           |  --------------------------------
   |                           |  Isi artikel lengkap...
   +---------------------------+
   ```
3. **Layout `split_right` (Teks Kiri, Gambar Kanan):**
   ```text
   [ <- Kembali ke Beranda ]
   [Badge Kategori] • [Tanggal]   +---------------------------+
   JUDUL ARTIKEL                  |                           |
   Ringkasan singkat...           |   Cover Image (Sticky)    |
   -----------------------------  |                           |
   Isi artikel lengkap...         +---------------------------+
   ```

- **Safe Structured Content Renderer:** Memecah `article.content` per blok baris kosong (`\n\n`):
  - Baris diawali `## ` → dirender sebagai `<h2>` (`font-display text-xl font-bold text-slate-900 mt-7 mb-3`).
  - Blok baris diawali `- ` → dirender sebagai `<ul>` bersih dengan bullet titik biru `#009FE3`.
  - Paragraf biasa → `<p className="text-base leading-relaxed text-slate-700">`.
- **Bagian Bawah Halaman:** Strip **Artikel Lainnya** (3 kartu artikel `published` lain) + CTA ringan menuju katalog Storefront (`Jelajahi Paket JavaMifi`).

---

## Bab 6 — Peta File, Rencana 3 Batch & Checklist QA

### Rencana Implementasi Bertahap
- **Batch A (Backend, Database & Seeder):**
  - `database/migrations/*_create_articles_table.php`
  - `app/Models/Article.php`
  - `database/seeders/ArticleSeeder.php` & `database/seeders/DatabaseSeeder.php`
  - `app/Http/Requests/Admin/StoreArticleRequest.php`
  - `app/Http/Requests/Admin/UpdateArticleRequest.php`
  - `app/Http/Controllers/Web/Admin/AdminArticleController.php`
  - `app/Http/Controllers/Web/StorefrontController.php` (props `articles` di `index()` + method `articleShow()`)
  - `routes/web.php`
- **Batch B (Admin CMS `What's New`):**
  - `resources/js/types/admin.ts` & `resources/js/types/storefront.ts`
  - `resources/js/layouts/admin-layout.tsx` (tambah menu `What's New`)
  - `resources/js/components/admin/article-form.tsx`
  - `resources/js/pages/admin/articles/index.tsx`
  - `resources/js/pages/admin/articles/create.tsx`
  - `resources/js/pages/admin/articles/edit.tsx`
- **Batch C (Storefront Slider & Halaman Detail):**
  - `resources/js/components/storefront/whats-new-section.tsx`
  - `resources/js/pages/storefront/index.tsx` (pasang `<WhatsNewSection articles={articles} />` setelah `<OrderFlowSection />`)
  - `resources/js/pages/storefront/article-show.tsx`

### Checklist QA
1. [ ] `php artisan migrate --seed` membuat tabel `articles` dan 5 artikel awal tanpa error.
2. [ ] Admin dapat membuat artikel baru dengan upload gambar (atau URL), memilih salah satu dari 3 layout (`hero_top`, `split_left`, `split_right`), mengubah status `Published`/`Draft`, mengedit, dan menghapus artikel.
3. [ ] Section **What's New** tampil tepat setelah **Alur Pemesanan** sebagai 1 baris slider yang otomatis looping kembali ke awal, berhenti saat hover, dan dapat dinavigasi via tombol `Prev / Next`.
4. [ ] Klik kartu artikel membuka `/whats-new/{slug}` dengan layout gambar & teks yang persis sesuai pengaturan Admin CMS.
5. [ ] Artikel berstatus `Draft` tidak muncul di slider beranda dan mengembalikan `404` jika URL-nya diakses publik.
6. [ ] `vendor/bin/pint --dirty --format agent`, `php artisan wayfinder:generate`, `npm run types:check`, dan `npm run build` seluruhnya lulus bersih.

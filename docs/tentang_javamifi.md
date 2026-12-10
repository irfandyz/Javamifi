# Profil & Informasi Lengkap JavaMifi

## 1. Profil Perusahaan

**JavaMifi** adalah perusahaan teknologi telekomunikasi asal Indonesia yang berfokus pada penyediaan solusi konektivitas internet perjalanan internasional (_Global Travel Connectivity_). Berbasis di Jakarta Selatan, JavaMifi melayani berbagai segmen pelancong asal Indonesia—mulai dari wisatawan individu (_solo traveler_), keluarga, pebisnis, jemaah Umrah/Haji, hingga kebutuhan korporat.

Dengan memanfaatkan teknologi **Cloud SIM / Virtual SIM** serta infrastruktur **eSIM**, JavaMifi memungkinkan pengguna tetap terhubung ke internet di lebih dari **200 negara dan destinasi** tanpa perlu mengganti kartu SIM fisik secara manual di setiap negara tujuan.

---

## 2. Produk Utama

### A. Pocket WiFi (4G & Ultra 5G)

Perangkat modem portabel sistem sewa yang dapat membagikan koneksi internet ke beberapa perangkat sekaligus.

- **Teknologi:** Menggunakan sistem _Cloud SIM_ yang secara otomatis terhubung ke jaringan operator lokal terbaik di negara tujuan.
- **Varian 4G:** Umumnya mendukung hingga **5 perangkat** bersamaan dengan daya tahan baterai sekitar 15–20 jam.
- **Varian Ultra 5G:** Mendukung kecepatan 5G di lebih dari 90 negara (dan 4G di 200+ negara), dapat digunakan hingga **16 perangkat** bersamaan dengan daya tahan baterai sekitar 11–15 jam.
- **Target Pengguna:** Keluarga, rombongan wisata, atau pelancong bisnis yang membawa banyak perangkat (smartphone, laptop, tablet).

### B. Java eSIM

Kartu SIM digital berbasis profil elektronik yang tidak memerlukan perangkat fisik maupun proses pengiriman logistik.

- **Aktivasi Instan:** Setelah pembayaran terverifikasi, kode QR aktivasi dikirimkan secara cepat melalui email dan aplikasi **JavaConnect**.
- **Keunggulan:** Tidak ada perangkat yang perlu diambil, diisi daya, atau dikembalikan setelah perjalanan selesai.
- **Target Pengguna:** _Solo traveler_ dan pengguna smartphone modern yang mendukung teknologi eSIM.

### C. JavaSIM (Physical SIM)

Kartu SIM fisik prabayar khusus perjalanan luar negeri.

- **Mekanisme:** Dikirimkan ke alamat pelanggan sebelum jadwal keberangkatan, lalu dipasang langsung di ponsel saat tiba di negara tujuan.
- **Target Pengguna:** Pelancong yang perangkatnya belum mendukung fitur eSIM dan tidak membutuhkan perangkat modem tambahan.

---

## 3. Skema Paket Data & Cakupan

JavaMifi biasanya membagi paket konektivitasnya berdasarkan kebutuhan kuota dan cakupan wilayah:

| Kategori                | Pilihan Paket                | Keterangan                                                                                                                                  |
| :---------------------- | :--------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------ |
| **Berdasarkan Kuota**   | **Unlimited (Savvy / Plus)** | Kuota harian kecepatan penuh dengan batas pemakaian wajar (_Fair Usage Policy_ / FUP) atau opsi _True Unlimited_ (tergantung paket/negara). |
|                         | **Fixed Quota**              | Kuota tetap selama masa berlaku perjalanan (misalnya 3 GB, 5 GB, 10 GB, dst.).                                                              |
| **Berdasarkan Wilayah** | **Single Country**           | Khusus untuk satu negara tujuan (misal: Jepang, Korea Selatan, Singapura, Arab Saudi).                                                      |
|                         | **Regional**                 | Mencakup beberapa negara dalam satu kawasan (misal: Asia, Eropa, Amerika Utara).                                                            |
|                         | **Global**                   | Mencakup puluhan hingga ratusan negara dalam satu paket untuk perjalanan multi-destinasi.                                                   |

---

## 4. Layanan Operasional & Ekosistem Digital

### A. Logistik Pengambilan & Pengembalian (Pocket WiFi & Physical SIM)

- **Pengiriman & Pengambilan (_Delivery / Pickup_):**
    - Pengiriman kurir ke alamat rumah atau kantor (biasanya dilakukan H-1 sebelum keberangkatan).
    - Pengambilan langsung (_self-pickup_) di _booth_ Bandara Internasional (seperti Bandara Soekarno-Hatta) yang beroperasi 24 jam.
- **Skema Deposit (Khusus Sewa Pocket WiFi):**
    - Pembayaran menggunakan Kartu Kredit umumnya bebas biaya deposit.
    - Pembayaran melalui Virtual Account atau QRIS biasanya dikenakan biaya deposit yang akan dikembalikan setelah perangkat diterima kembali dalam kondisi baik (umumnya dalam beberapa hari kerja; kebijakan nominal dapat bervariasi mengikuti ketentuan terbaru).
- **Pengembalian (_Return_):**
    - Dapat dikembalikan melalui _booth_ bandara saat tiba kembali di Indonesia, penjemputan kurir, atau _drop-off_ di gerai ritel mitra (seperti Indomaret/Indopaket).

### B. Aplikasi JavaConnect

Aplikasi mobile resmi milik JavaMifi yang berfungsi sebagai pusat kendali layanan digital pelanggan, meliputi:

- Pembelian paket eSIM dan Pocket WiFi secara langsung.
- Pemantauan sisa kuota dan masa aktif secara _real-time_.
- Fitur isi ulang (_top-up_) kuota saat sedang berada di luar negeri.
- Akses cepat ke dukungan pelanggan.

### C. Dukungan Pelanggan 24/7

Layanan _Travel Consultants_ yang beroperasi 24 jam setiap hari melalui WhatsApp dan obrolan dalam aplikasi untuk membantu kendala koneksi, aktivasi eSIM, maupun perpanjangan masa sewa di luar negeri.

---

## 5. Relevansi untuk Konsep Aplikasi (Technical Test)

Pemahaman model bisnis di atas diterjemahkan langsung ke dalam ruang lingkup, aturan bisnis, dan arsitektur aplikasi **JavaMifi Connect**:

1. **Diferensiasi Produk di CMS:**
    - Membedakan tipe `esim` (digital beli putus per paket, pengiriman instan via email, tanpa ongkir dan tanpa deposit), `pocket_wifi` (fisik sewa harian, membutuhkan pilihan metode pengambilan serta perhitungan deposit), dan `javasim` (kartu SIM fisik prabayar beli putus per paket, membutuhkan pilihan metode pengambilan/pengiriman fisik tanpa deposit dan tanpa pengembalian kartu).
2. **Skema Harga & Deposit:**
    - **`esim`:** Beli putus per paket (`subtotal_idr = price_per_day_idr`, `deposit_idr = 0`, `total_idr = subtotal_idr`), tanpa ongkir.
    - **`pocket_wifi`:** `(price_per_day_idr × duration_days) + deposit flat Rp 500.000` (minimal sewa 3 hari).
    - **`javasim`:** Beli putus per paket (`subtotal_idr = price_per_day_idr`, `deposit_idr = 0`, `total_idr = subtotal_idr`), dengan pengiriman fisik (`airport_pickup` / `home_delivery`) dan tanpa pengembalian kartu.
    - _Alasan teknis:_ Berbeda dengan kebijakan produksi yang membebaskan deposit khusus kartu kredit, pada aplikasi ini deposit Pocket WiFi disederhanakan menjadi **deposit flat _refundable_ Rp 500.000** karena payment gateway mengharuskan `gross_amount` ditetapkan secara final di backend sebelum pelanggan memilih metode pembayaran.
3. **Alur Pelanggan & Tracking (_Guest Checkout_):**
    - Pelanggan tidak perlu melakukan login atau registrasi (_Guest Checkout_).
    - Form checkout menyesuaikan tipe produk yang dipilih (tanggal keberangkatan, durasi hari untuk `pocket_wifi` atau masa aktif paket untuk `esim` & `javasim`, serta pilihan _Airport Pickup_ atau _Home Delivery_ untuk `pocket_wifi` dan `javasim`).
    - Pelacakan pesanan tersedia melalui **3 jalur**:
        1. _Redirect_ otomatis ke `/orders/{order_code}` pasca-checkout dengan _auto-polling_ status secara _real-time_.
        2. Halaman publik **Lacak Pesanan** (`/track`) dengan memasukkan `order_code`.
        3. Email otomatis dari **n8n** yang memuat tautan _tracking_ (`/orders/{order_code}`) beserta kode aktivasi eSIM, kode pickup/booking Pocket WiFi, atau kode pickup/resi JavaSIM.
4. **Otomatisasi n8n Berbasis Tipe Produk:**
    - Pesanan **`esim`** memicu pembuatan kode aktivasi digital (LPA/QR) dan pengiriman email instan ke pelanggan.
    - Pesanan **`pocket_wifi`** memicu pembuatan kode booking logistik (_Airport Pickup_ / pengiriman kurir) dan notifikasi penyiapan unit modem + catatan pengembalian deposit Rp 500.000.
    - Pesanan **`javasim`** memicu pembuatan kode booking logistik (_Airport Pickup_ / pengiriman kurir) dan notifikasi penyiapan kartu fisik JavaSIM (Physical SIM) beli putus tanpa catatan modem maupun deposit.
5. **Batas Ruang Lingkup (_Out of Scope_):**
    - Fitur aplikasi **JavaConnect** (_top-up_ & pemantauan kuota _real-time_) serta **live chat CS 24/7** hanya digunakan sebagai materi _branding/copywriting_ di Storefront dan **tidak dibangun** sebagai fitur backend pada proyek ini.

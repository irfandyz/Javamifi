<?php

namespace Database\Seeders;

use App\Models\Article;
use Illuminate\Database\Seeder;

class ArticleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $now = now();

        $articles = [
            [
                'title' => 'Panduan Aktivasi Java eSIM Kurang dari 1 Menit Sebelum Mendarat',
                'slug' => 'panduan-aktivasi-java-esim-kurang-dari-1-menit-sebelum-mendarat',
                'category' => 'Tips eSIM',
                'excerpt' => 'Ikuti langkah praktis memasang profil Java eSIM melalui QR code sebelum keberangkatan agar ponsel langsung terhubung ke jaringan lokal begitu pesawat mendarat.',
                'content' => <<<'TEXT'
Dengan Java eSIM, Anda tidak perlu lagi mencari konter kartu SIM lokal atau melepas kartu utama Indonesia saat tiba di bandara tujuan. Begitu pembayaran terverifikasi, kode QR aktivasi dikirim otomatis ke email dan langsung tampil di halaman status pesanan Anda.

## Persiapan Sebelum Berangkat dari Indonesia

Pastikan pemasangan profil eSIM dilakukan saat Anda masih terhubung ke jaringan WiFi yang stabil di rumah atau di ruang tunggu bandara. Masa aktif paket baru mulai dihitung ketika eSIM terhubung ke jaringan operator negara tujuan.

- Pastikan perangkat Anda mendukung fitur eSIM dan tidak terkunci oleh operator (carrier unlocked).
- Siapkan email berisi QR code Java eSIM di layar perangkat lain, atau simpan tangkapan layarnya untuk dipindai dari galeri.
- Beri label profil baru seperti "JavaMifi Travel" agar mudah dibedakan dari nomor utama Anda.

## Langkah Cepat Aktivasi di iPhone dan Android

Buka menu Pengaturan Seluler (iOS) atau Pengelola Kartu SIM (Android), lalu pilih Tambah eSIM dan pindai QR code yang Anda terima. Proses pemasangan umumnya selesai dalam waktu kurang dari satu menit.

- Setel Java eSIM sebagai jalur Data Seluler utama saat pesawat sudah mendarat di negara tujuan.
- Aktifkan opsi Data Roaming khusus pada profil Java eSIM, sementara Data Roaming pada kartu utama Indonesia tetap dimatikan.
- Matikan dan nyalakan kembali Mode Pesawat apabila sinyal operator lokal belum muncul dalam 30 detik.

## Tips Menjaga Nomor WhatsApp Tetap Aktif

Anda tetap dapat menerima panggilan dan pesan WhatsApp dengan nomor Indonesia tanpa mengubah pengaturan akun. Cukup gunakan profil Java eSIM untuk koneksi data internet dan biarkan kartu fisik utama Anda tetap berada di slot SIM untuk menerima SMS OTP perbankan.
TEXT,
                'cover_image' => null,
                'layout' => Article::LAYOUT_HERO_TOP,
                'is_published' => true,
                'published_at' => $now->copy()->subDays(1),
            ],
            [
                'title' => 'Lokasi Booth 24 Jam JavaMifi di Terminal 2 & 3 Bandara Soekarno-Hatta',
                'slug' => 'lokasi-booth-24-jam-javamifi-di-terminal-2-3-bandara-soekarno-hatta',
                'category' => 'Info Bandara',
                'excerpt' => 'Ketahui titik lokasi pengambilan dan pengembalian perangkat Pocket WiFi serta JavaSIM di Terminal 2 dan Terminal 3 Bandara Internasional Soekarno-Hatta yang beroperasi 24 jam.',
                'content' => <<<'TEXT'
Bagi pelanggan yang memilih metode pengambilan bandara (Airport Pickup), JavaMifi menyediakan booth resmi yang beroperasi 24 jam penuh setiap hari di Bandara Internasional Soekarno-Hatta. Anda dapat mengambil Pocket WiFi atau kartu JavaSIM kapan saja, termasuk untuk jadwal penerbangan dini hari.

## Lokasi Booth Terminal 3 Internasional

Booth utama JavaMifi di Terminal 3 terletak di area Keberangkatan Internasional dekat konter check-in maskapai internasional sehingga mudah dijangkau sebelum Anda menuju pemeriksaan imigrasi.

- Jam operasional: 24 jam setiap hari, termasuk hari libur nasional.
- Layanan tersedia: pengambilan perangkat Pocket WiFi, pengambilan JavaSIM, pengecekan unit, dan pengembalian perangkat.
- Waktu proses serah terima rata-rata hanya 2 hingga 3 menit dengan menunjukkan kode pesanan Anda.

## Lokasi Booth Terminal 2 Keberangkatan

Untuk penerbangan yang berangkat dari Terminal 2, booth JavaMifi berada di area lobi keberangkatan Terminal 2F. Petugas kami siap membantu memastikan baterai perangkat terisi penuh serta memeriksa kelengkapan kabel pengisi daya dan pouch pelindung sebelum Anda boarding.

## Prosedur Pengembalian & Pengembalian Deposit

Setelah kembali ke Indonesia, Anda cukup menyerahkan kembali unit Pocket WiFi beserta kelengkapannya di booth JavaMifi bandara atau melalui layanan kurir yang tersedia.

- Tunjukkan kode pesanan untuk verifikasi kondisi fisik perangkat di tempat.
- Deposit refundable Rp 500.000 akan diproses kembali secara otomatis setelah perangkat diterima dalam kondisi lengkap dan baik.
- Simpan bukti serah terima dari petugas booth sebagai arsip pengembalian Anda.
TEXT,
                'cover_image' => null,
                'layout' => Article::LAYOUT_SPLIT_LEFT,
                'is_published' => true,
                'published_at' => $now->copy()->subDays(3),
            ],
            [
                'title' => 'Pocket WiFi 5G vs Java eSIM: Mana yang Lebih Hemat untuk Liburan Keluarga ke Jepang?',
                'slug' => 'pocket-wifi-5g-vs-java-esim-mana-yang-lebih-hemat-untuk-liburan-keluarga-ke-jepang',
                'category' => 'Panduan Travel',
                'excerpt' => 'Bandingkan biaya harian, jumlah perangkat terhubung, dan fleksibilitas antara Pocket WiFi dan Java eSIM agar anggaran internet liburan keluarga ke Jepang tetap efisien.',
                'content' => <<<'TEXT'
Merencanakan perjalanan keluarga ke Tokyo, Osaka, dan Kyoto membutuhkan koneksi internet yang andal untuk navigasi kereta Shinkansen, terjemahan menu restoran, hingga berbagi momen perjalanan. Namun, memilih antara satu unit Pocket WiFi atau beberapa paket Java eSIM sering kali membingungkan.

## Keunggulan Pocket WiFi untuk Rombongan Keluarga

Satu perangkat Pocket WiFi 4G Savvy atau Ultra 5G JavaMifi dapat menghubungkan 5 hingga 16 perangkat secara bersamaan, mulai dari ponsel anggota keluarga, tablet anak, hingga laptop kerja.

- Lebih hemat untuk 3 sampai 5 orang yang selalu bepergian bersama dalam satu rute.
- Tidak perlu khawatir soal kompatibilitas eSIM pada ponsel anggota keluarga yang lebih senior atau perangkat lawas.
- Menggunakan teknologi Cloud SIM yang otomatis memilih sinyal terbaik antara jaringan SoftBank dan KDDI di seluruh Jepang.

## Kapan Java eSIM Menjadi Pilihan Lebih Praktis?

Jika anggota keluarga berencana berpisah jadwal belanja atau wisata di kota yang sama, Java eSIM memberi kebebasan penuh pada masing-masing ponsel tanpa harus selalu berdekatan dengan pembawa modem.

- Beli putus per paket tanpa deposit Rp 500.000 dan tanpa perlu mengambil atau mengembalikan perangkat fisik.
- Tidak menambah beban bawaan atau perlu mengisi daya perangkat tambahan di dalam tas harian.
- Aktivasi instan via QR code sehingga sangat cocok untuk solo traveler atau pasangan dengan ponsel berfitur eSIM.

## Rekomendasi Kombinasi Terbaik

Untuk keluarga beranggotakan 4 orang selama 7 hari di Jepang, menyewa 1 unit Pocket WiFi biasanya menghemat biaya hingga 40 persen dibandingkan membeli paket terpisah untuk setiap orang. Apabila orang tua berencana terpisah jadwal di hari tertentu, cukup tambahkan 1 paket Java eSIM cadangan agar semua tetap terhubung.
TEXT,
                'cover_image' => null,
                'layout' => Article::LAYOUT_SPLIT_RIGHT,
                'is_published' => true,
                'published_at' => $now->copy()->subDays(6),
            ],
            [
                'title' => 'Tips Menjaga Koneksi Stabil Saat Perjalanan Lintas Negara Eropa',
                'slug' => 'tips-menjaga-koneksi-stabil-saat-perjalanan-lintas-negara-eropa',
                'category' => 'Panduan Travel',
                'excerpt' => 'Pelajari cara kerja perpindahan jaringan multi-operator saat melintasi perbatasan kereta di Eropa serta langkah cepat menjaga koneksi tetap lancar di 35+ negara.',
                'content' => <<<'TEXT'
Perjalanan lintas negara di Eropa menggunakan kereta cepat antarnegara seperti Eurostar, TGV, atau Railjet sering kali membuat perangkat berpindah menara operator beberapa kali dalam satu hari. Dengan paket regional All Europe dari JavaMifi, Anda tidak perlu membeli kartu baru di setiap negara.

## Cara Kerja Auto-Switch Operator Lintas Perbatasan

Baik Pocket WiFi 4G All Europe maupun Java eSIM MAX Eropa 35+ Negara telah mendukung perpindahan jaringan otomatis di lebih dari 35 negara Uni Eropa, Inggris, dan Swiss.

- Saat melintasi perbatasan negara, perangkat membutuhkan waktu sekitar 15 hingga 45 detik untuk mendaftar ke operator mitra lokal terbaik.
- Hindari memaksa pemilihan operator secara manual kecuali diarahkan oleh panduan teknis, karena mode otomatis akan memilih sinyal terkuat.
- Di jalur terowongan pegunungan Alpen atau kereta bawah tanah, sinyal dapat melemah sementara dan akan pulih otomatis begitu keluar area tertutup.

## Optimasi Penggunaan Kuota Harian

Agar kecepatan penuh kuota harian Anda bertahan dari pagi hingga malam saat menjelajahi Paris, Zurich, hingga Roma, lakukan beberapa penyesuaian ringan di ponsel sebelum berangkat.

- Matikan pencadangan otomatis foto dan video beresolusi tinggi ke cloud melalui data seluler; lakukan sinkronisasi saat terhubung ke WiFi hotel.
- Unduh peta luring (offline maps) untuk kota tujuan utama di Google Maps sebagai cadangan navigasi di area stasiun bawah tanah.
- Nonaktifkan pembaruan otomatis aplikasi di latar belakang agar kuota tetap difokuskan untuk navigasi, pemesanan tiket, dan komunikasi.

## Langkah Cepat Jika Sinyal Terasa Lambat

Apabila kecepatan internet terasa tertahan setelah berpindah negara, cukup nyalakan Mode Pesawat selama 10 detik lalu matikan kembali untuk memicu penyegaran koneksi ke menara operator lokal terdekat.
TEXT,
                'cover_image' => null,
                'layout' => Article::LAYOUT_HERO_TOP,
                'is_published' => true,
                'published_at' => $now->copy()->subDays(9),
            ],
            [
                'title' => 'Mengenal JavaSIM Prabayar: Solusi Praktis untuk Ponsel Non-eSIM',
                'slug' => 'mengenal-javasim-prabayar-solusi-praktis-untuk-ponsel-non-esim',
                'category' => 'Produk & Fitur',
                'excerpt' => 'Ponsel Anda belum mendukung eSIM tetapi tetap ingin internet praktis tanpa membawa modem? Kenali keunggulan kartu SIM fisik prabayar JavaSIM yang siap pakai di berbagai destinasi.',
                'content' => <<<'TEXT'
Tidak semua smartphone mendukung teknologi eSIM, terutama beberapa seri Android kelas menengah atau perangkat yang dibeli sebelum 2021. JavaSIM hadir sebagai kartu SIM fisik prabayar beli putus yang langsung aktif saat dipasang di negara tujuan tanpa perlu membawa modem tambahan.

## Keunggulan Utama JavaSIM Prabayar

JavaSIM dirancang untuk memberikan pengalaman sepraktis eSIM namun kompatibel dengan hampir seluruh ponsel yang memiliki slot kartu SIM fisik terbuka (unlocked).

- Beli putus tanpa biaya sewa harian, tanpa deposit Rp 500.000, dan kartu tidak perlu dikembalikan setelah perjalanan selesai.
- Ukuran kartu 3-in-1 (Standard, Micro, dan Nano SIM) yang pas untuk berbagai tipe ponsel maupun tablet berslot SIM.
- Tersedia pilihan destinasi tunggal seperti Jepang dan Indonesia, hingga cakupan regional 11 negara Asia serta 27 negara Asia-Australia.

## Pilihan Pengiriman yang Fleksibel

Sama seperti Pocket WiFi, Anda dapat memesan JavaSIM secara daring melalui JavaMifi Connect dan memilih metode serah terima yang paling sesuai dengan jadwal keberangkatan.

- Home Delivery: kartu dikirim langsung ke alamat rumah atau kantor Anda sebelum hari keberangkatan.
- Airport Pickup: ambil kartu di booth 24 jam JavaMifi Bandara Soekarno-Hatta sebelum menuju gerbang keberangkatan.

## Tips Pemasangan Saat Mendarat

Simpan pin pembuka slot SIM (SIM ejector) di tas kabin agar Anda mudah menukar kartu saat pesawat mendarat. Simpan kartu SIM Indonesia Anda di tempat aman selama perjalanan, lalu aktifkan Data Roaming pada slot JavaSIM agar internet langsung menyala otomatis.
TEXT,
                'cover_image' => null,
                'layout' => Article::LAYOUT_SPLIT_LEFT,
                'is_published' => true,
                'published_at' => $now->copy()->subDays(12),
            ],
        ];

        foreach ($articles as $article) {
            Article::query()->updateOrCreate(
                ['slug' => $article['slug']],
                $article,
            );
        }
    }
}

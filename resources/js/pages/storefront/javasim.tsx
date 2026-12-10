import { Head } from '@inertiajs/react';
import { CheckCircle2, Cpu, Truck } from 'lucide-react';
import {
    ProductCategoryView,
    type CategoryHighlightMetric,
} from '@/components/storefront/product-category-view';
import GuestLayout from '@/layouts/guest-layout';
import type { JavasimPageProps } from '@/types/storefront';

const JAVASIM_HIGHLIGHTS: readonly [
    CategoryHighlightMetric,
    CategoryHighlightMetric,
    CategoryHighlightMetric,
] = [
    {
        label: 'Kompatibilitas Luas',
        value: 'Ponsel Non-eSIM',
        description:
            'Triple-Cut SIM (Standard, Micro, Nano) siap pasang untuk smartphone ber-slot SIM fisik',
        icon: Cpu,
    },
    {
        label: 'Skema Beli Putus',
        value: 'Tanpa Deposit',
        description:
            'Harga final per paket (masa aktif 7–30 hari) bebas deposit dan tanpa pengembalian kartu',
        icon: CheckCircle2,
    },
    {
        label: 'Pengiriman Fleksibel',
        value: 'Pickup / Kurir H-1',
        description:
            'Ambil di Booth Bandara Soekarno-Hatta 24 Jam atau kirim kurir H-1 ke alamat Anda',
        icon: Truck,
    },
];

export default function JavasimPage({
    products,
    initialSearch = '',
}: JavasimPageProps) {
    return (
        <GuestLayout>
            <Head title="JavaSIM Physical SIM Prabayar — Internet Luar Negeri" />
            <ProductCategoryView
                categoryType="javasim"
                products={products}
                initialSearch={initialSearch}
                eyebrow="Beli Putus Kartu Fisik • Untuk Ponsel Non-eSIM"
                title="JavaSIM (Physical SIM)"
                subtitle="Kartu SIM fisik prabayar beli putus untuk perjalanan domestik, Jepang, hingga 27 negara Asia–Australia. Dikirim sebelum keberangkatan atau ambil di bandara tanpa deposit dan tanpa pengembalian."
                catalogTitle="Pilih Paket JavaSIM Anda"
                catalogDescription="Filter berdasarkan destinasi atau kelas paket (Domestik, Single, Plus, Regional). Harga sudah final per paket tanpa biaya deposit."
                highlights={JAVASIM_HIGHLIGHTS}
            />
        </GuestLayout>
    );
}

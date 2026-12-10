import { Head } from '@inertiajs/react';
import { Globe, Signal, Zap } from 'lucide-react';
import {
    ProductCategoryView,
    type CategoryHighlightMetric,
} from '@/components/storefront/product-category-view';
import GuestLayout from '@/layouts/guest-layout';
import type { ProductCategoryPageProps } from '@/types/storefront';

const ESIM_HIGHLIGHTS: readonly [
    CategoryHighlightMetric,
    CategoryHighlightMetric,
    CategoryHighlightMetric,
] = [
    {
        label: 'Skema Beli Putus',
        value: 'Kelas GO • MAX • ULTRA',
        description:
            'Harga final per paket (masa aktif 5–30 hari) tanpa sewa harian & tanpa deposit',
        icon: Zap,
    },
    {
        label: 'Logistik & Perangkat',
        value: '100% Tanpa Modem',
        description:
            'Aktivasi QR Code & LPA instan ke email tanpa perlu ambil atau kembalikan unit',
        icon: Globe,
    },
    {
        label: 'Kualitas Jaringan',
        value: '4G / 5G Lokal',
        description:
            'Terhubung ke operator utama seperti SoftBank, SKT, Singtel & jaringan global',
        icon: Signal,
    },
];

export default function EsimPage({
    products,
    initialSearch = '',
}: ProductCategoryPageProps) {
    return (
        <GuestLayout>
            <Head title="Java eSIM Luar Negeri Aktivasi QR Instan" />
            <ProductCategoryView
                categoryType="esim"
                products={products}
                initialSearch={initialSearch}
                eyebrow="Beli Putus per Paket • Untuk Solo Traveler"
                title="Java eSIM"
                subtitle="Kartu SIM digital beli putus per paket (kelas GO, MAX, dan ULTRA) dengan masa aktif 5–30 hari. Cukup pindai kode QR dari email untuk langsung terhubung tanpa deposit dan tanpa membawa modem."
                catalogTitle="Pilih Paket Java eSIM Anda"
                catalogDescription="Bandingkan negara/wilayah serta kelas GO, MAX, dan ULTRA. Harga sudah final per paket dengan aktivasi QR & LPA instan."
                highlights={ESIM_HIGHLIGHTS}
            />
        </GuestLayout>
    );
}

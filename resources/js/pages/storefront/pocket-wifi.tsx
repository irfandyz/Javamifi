import { Head } from '@inertiajs/react';
import { BatteryCharging, Building2, Users } from 'lucide-react';
import {
    ProductCategoryView,
    type CategoryHighlightMetric,
} from '@/components/storefront/product-category-view';
import GuestLayout from '@/layouts/guest-layout';
import type { ProductCategoryPageProps } from '@/types/storefront';

const POCKET_WIFI_HIGHLIGHTS: readonly [
    CategoryHighlightMetric,
    CategoryHighlightMetric,
    CategoryHighlightMetric,
] = [
    {
        label: 'Multi-Perangkat',
        value: '5–16 Perangkat',
        description:
            'Kelas 4G Savvy & 4G Plus (5 device) dan Ultra 5G Regional/Global (16 device)',
        icon: Users,
    },
    {
        label: 'Daya Tahan Baterai',
        value: '15–20 Jam',
        description:
            'Baterai 15–20 jam untuk 4G dan hingga 15 jam (11 jam mode 5G) untuk Ultra 5G',
        icon: BatteryCharging,
    },
    {
        label: 'Skema Sewa Harian',
        value: 'Min. 3 Hari',
        description:
            'Pickup Bandara 24 Jam atau Kurir H-1 dengan deposit refundable Rp 500.000',
        icon: Building2,
    },
];

export default function PocketWifiPage({
    products,
    initialSearch = '',
}: ProductCategoryPageProps) {
    return (
        <GuestLayout>
            <Head title="Pocket WiFi 4G & Ultra 5G Luar Negeri" />
            <ProductCategoryView
                categoryType="pocket_wifi"
                products={products}
                initialSearch={initialSearch}
                eyebrow="Sewa Harian Min. 3 Hari • Untuk Keluarga & Rombongan"
                title="Pocket WiFi 4G & Ultra 5G"
                subtitle="Modem portabel Cloud SIM sistem sewa harian (minimal 3 hari) dengan kelas 4G Savvy & 4G Plus untuk 5 perangkat serta Ultra 5G khusus Regional & Global untuk hingga 16 perangkat."
                catalogTitle="Pilih Paket Pocket WiFi Anda"
                catalogDescription="Filter berdasarkan negara/wilayah atau kelas paket (4G Savvy, 4G Plus, Ultra 5G). Semua sewa harian minimal 3 hari dengan deposit refundable Rp 500.000."
                highlights={POCKET_WIFI_HIGHLIGHTS}
            />
        </GuestLayout>
    );
}

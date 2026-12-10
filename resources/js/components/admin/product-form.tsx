import { Link, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    Banknote,
    Cpu,
    Globe2,
    Info,
    Layers,
    Save,
    Settings2,
    ShieldCheck,
    Smartphone,
    Wifi,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { ProductTypeTile } from '@/components/admin/product-type-tile';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import {
    index as productsIndex,
    store,
    update,
} from '@/routes/admin/products';
import type { AdminProductItem } from '@/types/admin';
import {
    formatIdr,
    getRegionScopeLabel,
    type PricingMode,
    type ProductType,
    type RegionScope,
} from '@/types/storefront';

const POCKET_WIFI_DEPOSIT_IDR = 500000;
const ESIM_TIER_OPTIONS = ['GO', 'MAX', 'ULTRA'] as const;
const POCKET_WIFI_TIER_OPTIONS = ['4G Savvy', '4G Plus', 'Ultra 5G'] as const;
const JAVASIM_TIER_OPTIONS = [
    'Domestik',
    'Single',
    'Plus',
    'Regional',
] as const;

const INPUT_CLASS =
    'rounded-xl border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus-visible:border-sky-500 focus-visible:ring-sky-500/20';

const SELECT_CLASS =
    'flex h-9 w-full rounded-xl border border-slate-200 bg-white px-3 py-1 text-sm text-slate-900 shadow-xs transition-colors focus-visible:border-sky-500 focus-visible:ring-2 focus-visible:ring-sky-500/20 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500';

const TEXTAREA_CLASS =
    'flex w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs placeholder:text-slate-400 focus-visible:border-sky-500 focus-visible:ring-2 focus-visible:ring-sky-500/20 focus-visible:outline-none';

function getTierOptionsForType(type: ProductType): readonly string[] {
    switch (type) {
        case 'esim':
            return ESIM_TIER_OPTIONS;
        case 'javasim':
            return JAVASIM_TIER_OPTIONS;
        case 'pocket_wifi':
            return POCKET_WIFI_TIER_OPTIONS;
    }
}

function getProductTypeLabel(type: ProductType): string {
    switch (type) {
        case 'esim':
            return 'Java eSIM';
        case 'javasim':
            return 'JavaSIM';
        case 'pocket_wifi':
            return 'Pocket WiFi';
    }
}

function toPreviewSlug(value: string): string {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
}

interface ProductFormData {
    name: string;
    slug: string;
    type: ProductType;
    country: string;
    region_scope: RegionScope;
    quota_label: string;
    price_per_day_idr: string;
    description: string;
    is_active: boolean;
    specs: {
        tier: string;
        pricing_mode: PricingMode;
        validity_days: string;
        min_days: string;
        coverage_summary: string;
        network: string;
        max_devices: string;
        battery_hours: string;
        activation: string;
        fup_policy: string;
    };
}

export interface ProductFormProps {
    mode: 'create' | 'edit';
    product?: AdminProductItem | null;
}

function buildInitialData(product: AdminProductItem | null): ProductFormData {
    const productType = product?.type ?? 'esim';

    return {
        name: product?.name ?? '',
        slug: product?.slug ?? '',
        type: productType,
        country: product?.country ?? '',
        region_scope: product?.region_scope ?? 'single',
        quota_label: product?.quota_label ?? '',
        price_per_day_idr: product ? String(product.price_per_day_idr) : '',
        description: product?.description ?? '',
        is_active: product?.is_active ?? true,
        specs: {
            tier: product?.specs?.tier ?? '',
            pricing_mode:
                productType === 'pocket_wifi'
                    ? 'daily'
                    : (product?.specs?.pricing_mode ?? 'package'),
            validity_days:
                product?.specs?.validity_days !== undefined &&
                product?.specs?.validity_days !== null
                    ? String(product.specs.validity_days)
                    : '',
            min_days:
                product?.specs?.min_days !== undefined &&
                product?.specs?.min_days !== null
                    ? String(product.specs.min_days)
                    : productType === 'pocket_wifi'
                      ? '3'
                      : '',
            coverage_summary: product?.specs?.coverage_summary ?? '',
            network: product?.specs?.network ?? '',
            max_devices:
                product?.specs?.max_devices !== undefined &&
                product?.specs?.max_devices !== null
                    ? String(product.specs.max_devices)
                    : '',
            battery_hours:
                product?.specs?.battery_hours !== undefined &&
                product?.specs?.battery_hours !== null
                    ? String(product.specs.battery_hours)
                    : '',
            activation: product?.specs?.activation ?? '',
            fup_policy: product?.specs?.fup_policy ?? '',
        },
    };
}

export function ProductForm({ mode, product = null }: ProductFormProps) {
    const isEditing = mode === 'edit' && product !== null;

    const { data, setData, post, put, processing, errors } =
        useForm<ProductFormData>(buildInitialData(product));

    const fieldErrors = errors as Record<string, string | undefined>;
    const errorCount = Object.values(fieldErrors).filter(Boolean).length;
    const parsedPrice = Number.parseInt(data.price_per_day_idr, 10);
    const hasValidPrice = Number.isFinite(parsedPrice) && parsedPrice > 0;
    const depositIdr =
        data.type === 'pocket_wifi' ? POCKET_WIFI_DEPOSIT_IDR : 0;

    const availableTierOptions = getTierOptionsForType(data.type);
    const isPocketWifi = data.type === 'pocket_wifi';
    const isPackagePricing =
        !isPocketWifi && data.specs.pricing_mode === 'package';

    const previewSlug =
        toPreviewSlug(data.slug) ||
        toPreviewSlug(data.name) ||
        'otomatis-dari-nama';

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const options = {
            preserveScroll: true,
        };

        if (isEditing && product) {
            put(update.url(product.id), options);
            return;
        }

        post(store.url(), options);
    };

    const setSpec = <K extends keyof ProductFormData['specs']>(
        key: K,
        value: ProductFormData['specs'][K],
    ): void => {
        setData('specs', {
            ...data.specs,
            [key]: value,
        });
    };

    const handleTypeChange = (nextType: ProductType): void => {
        const tierOptions = getTierOptionsForType(nextType);
        const isPackageType = nextType === 'esim' || nextType === 'javasim';

        setData({
            ...data,
            type: nextType,
            specs: {
                ...data.specs,
                pricing_mode: isPackageType ? 'package' : 'daily',
                tier: tierOptions.includes(data.specs.tier)
                    ? data.specs.tier
                    : '',
                min_days:
                    nextType === 'pocket_wifi'
                        ? data.specs.min_days || '3'
                        : '',
                validity_days: isPackageType ? data.specs.validity_days : '',
            },
        });
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12"
        >
            {/* Kolom Kiri: Kartu Section Form */}
            <div className="space-y-5 lg:col-span-8">
                {/* Kartu 1 — Informasi Dasar & Pilar Produk */}
                <section
                    aria-labelledby="section-basic-info"
                    className="rounded-2xl border border-slate-200 bg-white shadow-xs"
                >
                    <div className="flex items-center gap-3 border-b border-slate-200 px-6 py-4">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700">
                            <Layers className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div>
                            <h2
                                id="section-basic-info"
                                className="font-display text-sm font-semibold text-slate-900"
                            >
                                Informasi Dasar & Pilar Produk
                            </h2>
                            <p className="text-xs text-slate-500">
                                Pilih pilar produk, identitas katalog, negara
                                tujuan, dan status visibilitas di Storefront.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-5 p-6">
                        {/* Pemilih 3 Pilar Produk */}
                        <div className="space-y-2">
                            <Label className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
                                Pilar Produk
                            </Label>
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                <button
                                    type="button"
                                    onClick={() => handleTypeChange('esim')}
                                    className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                                        data.type === 'esim'
                                            ? 'border-sky-600 bg-sky-50/70 ring-1 ring-sky-600'
                                            : 'border-slate-200 bg-white hover:border-slate-300'
                                    }`}
                                >
                                    <span
                                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                            data.type === 'esim'
                                                ? 'bg-sky-700 text-white'
                                                : 'bg-slate-100 text-slate-600'
                                        }`}
                                    >
                                        <Smartphone
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-slate-900">
                                            Java eSIM
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            Beli putus digital • Deposit Rp 0
                                        </p>
                                    </div>
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        handleTypeChange('pocket_wifi')
                                    }
                                    className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                                        data.type === 'pocket_wifi'
                                            ? 'border-sky-600 bg-sky-50/70 ring-1 ring-sky-600'
                                            : 'border-slate-200 bg-white hover:border-slate-300'
                                    }`}
                                >
                                    <span
                                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                            data.type === 'pocket_wifi'
                                                ? 'bg-[#0C1E35] text-amber-300'
                                                : 'bg-slate-100 text-slate-600'
                                        }`}
                                    >
                                        <Wifi
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-slate-900">
                                            Pocket WiFi
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            Sewa min. 3 hr • Deposit Rp 500.000
                                        </p>
                                    </div>
                                </button>

                                <button
                                    type="button"
                                    onClick={() => handleTypeChange('javasim')}
                                    className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                                        data.type === 'javasim'
                                            ? 'border-sky-600 bg-sky-50/70 ring-1 ring-sky-600'
                                            : 'border-slate-200 bg-white hover:border-slate-300'
                                    }`}
                                >
                                    <span
                                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                            data.type === 'javasim'
                                                ? 'bg-amber-500 text-[#0C1E35]'
                                                : 'bg-slate-100 text-slate-600'
                                        }`}
                                    >
                                        <Cpu
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-slate-900">
                                            JavaSIM
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            SIM fisik beli putus • Deposit Rp 0
                                        </p>
                                    </div>
                                </button>
                            </div>
                            <InputError message={fieldErrors.type} />
                        </div>

                        {/* Nama & Slug */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="product-name"
                                    className="text-slate-700"
                                >
                                    Nama Produk
                                </Label>
                                <Input
                                    id="product-name"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData('name', e.target.value)
                                    }
                                    placeholder="Java eSIM Jepang Unlimited"
                                    required
                                    maxLength={120}
                                    className={INPUT_CLASS}
                                />
                                <InputError message={fieldErrors.name} />
                            </div>

                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="product-slug"
                                    className="text-slate-700"
                                >
                                    Slug URL{' '}
                                    <span className="font-normal text-slate-400">
                                        (opsional, auto-generate)
                                    </span>
                                </Label>
                                <Input
                                    id="product-slug"
                                    value={data.slug}
                                    onChange={(e) =>
                                        setData('slug', e.target.value)
                                    }
                                    placeholder="otomatis-dari-nama-produk"
                                    maxLength={140}
                                    className={`${INPUT_CLASS} font-mono text-xs`}
                                />
                                <InputError message={fieldErrors.slug} />
                            </div>
                        </div>

                        {/* Negara, Cakupan Wilayah, Label Kuota */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="product-country"
                                    className="text-slate-700"
                                >
                                    Negara / Destinasi
                                </Label>
                                <Input
                                    id="product-country"
                                    value={data.country}
                                    onChange={(e) =>
                                        setData('country', e.target.value)
                                    }
                                    placeholder="Jepang"
                                    required
                                    maxLength={80}
                                    className={INPUT_CLASS}
                                />
                                <InputError message={fieldErrors.country} />
                            </div>

                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="product-region-scope"
                                    className="text-slate-700"
                                >
                                    Cakupan Wilayah
                                </Label>
                                <select
                                    id="product-region-scope"
                                    value={data.region_scope}
                                    onChange={(e) =>
                                        setData(
                                            'region_scope',
                                            e.target.value as RegionScope,
                                        )
                                    }
                                    className={SELECT_CLASS}
                                >
                                    <option value="single">
                                        Single Country
                                    </option>
                                    <option value="regional">Regional</option>
                                    <option value="global">Global</option>
                                </select>
                                <InputError
                                    message={fieldErrors.region_scope}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="product-quota"
                                    className="text-slate-700"
                                >
                                    Label Kuota
                                </Label>
                                <Input
                                    id="product-quota"
                                    value={data.quota_label}
                                    onChange={(e) =>
                                        setData('quota_label', e.target.value)
                                    }
                                    placeholder="Unlimited FUP 1GB/hari"
                                    required
                                    maxLength={80}
                                    className={INPUT_CLASS}
                                />
                                <InputError message={fieldErrors.quota_label} />
                            </div>
                        </div>

                        {/* Deskripsi */}
                        <div className="space-y-1.5">
                            <Label
                                htmlFor="product-description"
                                className="text-slate-700"
                            >
                                Deskripsi Singkat
                            </Label>
                            <textarea
                                id="product-description"
                                rows={3}
                                required
                                maxLength={1000}
                                value={data.description}
                                onChange={(e) =>
                                    setData('description', e.target.value)
                                }
                                placeholder="Jelaskan keunggulan paket, cakupan operator lokal, dan rekomendasi pengguna..."
                                className={TEXTAREA_CLASS}
                            />
                            <InputError message={fieldErrors.description} />
                        </div>

                        {/* Status Aktif */}
                        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3">
                            <Checkbox
                                id="product-is-active"
                                checked={data.is_active}
                                onCheckedChange={(checked) =>
                                    setData('is_active', checked === true)
                                }
                                className="mt-0.5 border-slate-300 bg-white data-[state=checked]:border-[#0C1E35] data-[state=checked]:bg-[#0C1E35] data-[state=checked]:text-white"
                            />
                            <div className="space-y-0.5">
                                <Label
                                    htmlFor="product-is-active"
                                    className="cursor-pointer text-sm font-medium text-slate-900"
                                >
                                    Tampilkan produk ini secara aktif di
                                    Storefront publik
                                </Label>
                                <p className="text-xs text-slate-500">
                                    Produk nonaktif tetap aman tersimpan di CMS
                                    namun disembunyikan dari halaman katalog
                                    pelanggan.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Kartu 2 — Harga & Kebijakan Deposit */}
                <section
                    aria-labelledby="section-pricing-deposit"
                    className="rounded-2xl border border-slate-200 bg-white shadow-xs"
                >
                    <div className="flex items-center gap-3 border-b border-slate-200 px-6 py-4">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700">
                            <Banknote className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div>
                            <h2
                                id="section-pricing-deposit"
                                className="font-display text-sm font-semibold text-slate-900"
                            >
                                Harga & Kebijakan Deposit
                            </h2>
                            <p className="text-xs text-slate-500">
                                Atur skema tarif IDR dan tinjau kebijakan
                                deposit otomatis yang terkunci di backend.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-4 p-6">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="spec-pricing-mode"
                                    className="text-slate-700"
                                >
                                    Skema Harga
                                </Label>
                                <select
                                    id="spec-pricing-mode"
                                    value={data.specs.pricing_mode}
                                    disabled={isPocketWifi}
                                    onChange={(e) =>
                                        setSpec(
                                            'pricing_mode',
                                            e.target.value as PricingMode,
                                        )
                                    }
                                    className={SELECT_CLASS}
                                >
                                    {!isPocketWifi && (
                                        <option value="package">
                                            Beli Putus per Paket (package)
                                        </option>
                                    )}
                                    <option value="daily">
                                        Tarif Harian (daily)
                                    </option>
                                </select>
                                <p className="text-xs text-slate-500">
                                    {isPocketWifi
                                        ? 'Pocket WiFi terkunci pada skema sewa harian (min. 3 hari).'
                                        : 'Default Java eSIM & JavaSIM adalah beli putus per paket.'}
                                </p>
                                <InputError
                                    message={fieldErrors['specs.pricing_mode']}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="product-price"
                                    className="text-slate-700"
                                >
                                    {isPackagePricing
                                        ? 'Harga Paket Beli Putus (IDR)'
                                        : 'Harga Sewa per Hari (IDR)'}
                                </Label>
                                <Input
                                    id="product-price"
                                    type="number"
                                    min={1000}
                                    max={50000000}
                                    step={1000}
                                    value={data.price_per_day_idr}
                                    onChange={(e) =>
                                        setData(
                                            'price_per_day_idr',
                                            e.target.value,
                                        )
                                    }
                                    placeholder={
                                        isPackagePricing ? '79000' : '40000'
                                    }
                                    required
                                    className={`${INPUT_CLASS} tabular-nums`}
                                />
                                {hasValidPrice && (
                                    <p className="text-xs text-slate-500 tabular-nums">
                                        Tarif tampil:{' '}
                                        <span className="font-semibold text-slate-800">
                                            {formatIdr(parsedPrice)}{' '}
                                            {isPackagePricing
                                                ? '/ paket'
                                                : '/ hari'}
                                        </span>
                                    </p>
                                )}
                                <InputError
                                    message={fieldErrors.price_per_day_idr}
                                />
                            </div>
                        </div>

                        {/* Kotak Info Transparan Aturan Deposit Terkunci */}
                        <div
                            className={`flex items-start gap-3 rounded-xl border px-4 py-3.5 ${
                                isPocketWifi
                                    ? 'border-amber-200 bg-amber-50/70'
                                    : 'border-slate-200 bg-slate-50'
                            }`}
                        >
                            <Info
                                className={`mt-0.5 h-4 w-4 shrink-0 ${
                                    isPocketWifi
                                        ? 'text-amber-700'
                                        : 'text-sky-700'
                                }`}
                                aria-hidden="true"
                            />
                            <div className="text-xs leading-relaxed text-slate-600">
                                <p className="font-semibold text-slate-900">
                                    Aturan Deposit Terkunci:{' '}
                                    <span className="tabular-nums">
                                        {formatIdr(depositIdr)}
                                    </span>
                                    {isPocketWifi && (
                                        <span className="ml-1.5 inline-flex items-center rounded-md border border-amber-300 bg-white px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-amber-800 uppercase">
                                            Flat Refundable
                                        </span>
                                    )}
                                </p>
                                <p className="mt-1">
                                    {isPocketWifi
                                        ? 'Pocket WiFi otomatis menerapkan deposit jaminan perangkat sebesar Rp 500.000 (refundable setelah unit dikembalikan) pada kalkulasi OrderPricingService.'
                                        : data.type === 'javasim'
                                          ? 'JavaSIM (SIM fisik beli putus) bebas biaya deposit (Rp 0) dan tanpa pengembalian kartu.'
                                          : 'Java eSIM bebas biaya deposit (Rp 0) dan dikirim instan secara digital melalui email.'}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Kartu 3 — Spesifikasi Teknis (specs) */}
                <section
                    aria-labelledby="section-technical-specs"
                    className="rounded-2xl border border-slate-200 bg-white shadow-xs"
                >
                    <div className="flex items-center gap-3 border-b border-slate-200 px-6 py-4">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700">
                            <Settings2 className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div>
                            <h2
                                id="section-technical-specs"
                                className="font-display text-sm font-semibold text-slate-900"
                            >
                                Spesifikasi Teknis
                            </h2>
                            <p className="text-xs text-slate-500">
                                Informasi teknis opsional yang disimpan ke kolom
                                PostgreSQL{' '}
                                <span className="font-mono text-slate-700">
                                    specs (jsonb)
                                </span>
                                .
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label
                                htmlFor="spec-tier"
                                className="text-slate-700"
                            >
                                Kelas Paket (Tier)
                            </Label>
                            <select
                                id="spec-tier"
                                value={data.specs.tier}
                                onChange={(e) =>
                                    setSpec('tier', e.target.value)
                                }
                                className={SELECT_CLASS}
                            >
                                <option value="">Pilih kelas...</option>
                                {availableTierOptions.map((tierOption) => (
                                    <option key={tierOption} value={tierOption}>
                                        {tierOption}
                                    </option>
                                ))}
                            </select>
                            <InputError message={fieldErrors['specs.tier']} />
                        </div>

                        <div className="space-y-1.5">
                            <Label
                                htmlFor="spec-validity-days"
                                className="text-slate-700"
                            >
                                Masa Aktif (Hari)
                            </Label>
                            <Input
                                id="spec-validity-days"
                                type="number"
                                min={1}
                                max={365}
                                value={data.specs.validity_days}
                                onChange={(e) =>
                                    setSpec('validity_days', e.target.value)
                                }
                                placeholder={isPackagePricing ? '7' : '-'}
                                className={`${INPUT_CLASS} tabular-nums`}
                            />
                            <InputError
                                message={fieldErrors['specs.validity_days']}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label
                                htmlFor="spec-min-days"
                                className="text-slate-700"
                            >
                                Minimal Sewa (Hari)
                            </Label>
                            <Input
                                id="spec-min-days"
                                type="number"
                                min={1}
                                max={30}
                                value={data.specs.min_days}
                                onChange={(e) =>
                                    setSpec('min_days', e.target.value)
                                }
                                placeholder={isPocketWifi ? '3' : '-'}
                                className={`${INPUT_CLASS} tabular-nums`}
                            />
                            <InputError
                                message={fieldErrors['specs.min_days']}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label
                                htmlFor="spec-network"
                                className="text-slate-700"
                            >
                                Jaringan
                            </Label>
                            <Input
                                id="spec-network"
                                value={data.specs.network}
                                onChange={(e) =>
                                    setSpec('network', e.target.value)
                                }
                                placeholder="4G LTE / Ultra 5G"
                                maxLength={100}
                                className={INPUT_CLASS}
                            />
                            <InputError
                                message={fieldErrors['specs.network']}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label
                                htmlFor="spec-max-devices"
                                className="text-slate-700"
                            >
                                Maks. Perangkat
                            </Label>
                            <Input
                                id="spec-max-devices"
                                type="number"
                                min={1}
                                max={50}
                                value={data.specs.max_devices}
                                onChange={(e) =>
                                    setSpec('max_devices', e.target.value)
                                }
                                placeholder={isPocketWifi ? '5' : '1'}
                                className={`${INPUT_CLASS} tabular-nums`}
                            />
                            <InputError
                                message={fieldErrors['specs.max_devices']}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label
                                htmlFor="spec-battery"
                                className="text-slate-700"
                            >
                                Baterai (Jam)
                            </Label>
                            <Input
                                id="spec-battery"
                                type="number"
                                min={1}
                                max={72}
                                value={data.specs.battery_hours}
                                onChange={(e) =>
                                    setSpec('battery_hours', e.target.value)
                                }
                                placeholder={isPocketWifi ? '15' : '-'}
                                className={`${INPUT_CLASS} tabular-nums`}
                            />
                            <InputError
                                message={fieldErrors['specs.battery_hours']}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label
                                htmlFor="spec-activation"
                                className="text-slate-700"
                            >
                                Aktivasi / Pengambilan
                            </Label>
                            <Input
                                id="spec-activation"
                                value={data.specs.activation}
                                onChange={(e) =>
                                    setSpec('activation', e.target.value)
                                }
                                maxLength={160}
                                placeholder={
                                    data.type === 'javasim'
                                        ? 'Pasang langsung di slot SIM ponsel saat mendarat'
                                        : isPocketWifi
                                          ? 'Airport Pickup Bandara atau Kurir H-1'
                                          : 'QR Code instan via Email'
                                }
                                className={INPUT_CLASS}
                            />
                            <InputError
                                message={fieldErrors['specs.activation']}
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label
                                htmlFor="spec-fup"
                                className="text-slate-700"
                            >
                                Kebijakan FUP
                            </Label>
                            <Input
                                id="spec-fup"
                                value={data.specs.fup_policy}
                                onChange={(e) =>
                                    setSpec('fup_policy', e.target.value)
                                }
                                maxLength={160}
                                placeholder="Kecepatan penuh 1GB/hari, lanjut 512kbps"
                                className={INPUT_CLASS}
                            />
                            <InputError
                                message={fieldErrors['specs.fup_policy']}
                            />
                        </div>

                        <div className="space-y-1.5 sm:col-span-2">
                            <Label
                                htmlFor="spec-coverage-summary"
                                className="text-slate-700"
                            >
                                Ringkasan Cakupan Negara{' '}
                                <span className="font-normal text-slate-400">
                                    (untuk Regional / Global)
                                </span>
                            </Label>
                            <Input
                                id="spec-coverage-summary"
                                value={data.specs.coverage_summary}
                                onChange={(e) =>
                                    setSpec('coverage_summary', e.target.value)
                                }
                                maxLength={300}
                                placeholder="Contoh: 15 Negara Asia termasuk Jepang, Korea, Taiwan, Hong Kong, Singapura"
                                className={INPUT_CLASS}
                            />
                            <InputError
                                message={fieldErrors['specs.coverage_summary']}
                            />
                        </div>
                    </div>
                </section>
            </div>

            {/* Kolom Kanan: Sticky Live Preview + Aksi Simpan */}
            <aside className="space-y-4 lg:sticky lg:top-24 lg:col-span-4">
                {/* Kartu Live Preview Ringkasan Produk */}
                <section
                    aria-label="Live Preview Ringkasan Produk"
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
                >
                    <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-5 py-3.5">
                        <p className="text-xs font-semibold tracking-wider text-slate-600 uppercase">
                            Live Preview Produk
                        </p>
                        <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] leading-tight font-medium ${
                                data.is_active
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                    : 'border-slate-200 bg-slate-100 text-slate-600'
                            }`}
                        >
                            <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                    data.is_active
                                        ? 'bg-emerald-500'
                                        : 'bg-slate-400'
                                }`}
                                aria-hidden="true"
                            />
                            <span>{data.is_active ? 'Aktif' : 'Nonaktif'}</span>
                        </span>
                    </div>

                    <div className="space-y-4 p-5">
                        <div className="flex items-start gap-3">
                            <ProductTypeTile
                                type={data.type}
                                className="h-10 w-10 rounded-xl"
                            />
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-[11px] font-semibold tracking-wide text-sky-700 uppercase">
                                        {getProductTypeLabel(data.type)}
                                    </span>
                                    {data.specs.tier && (
                                        <span className="inline-flex items-center rounded-md border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] leading-none font-semibold text-amber-800">
                                            {data.specs.tier}
                                        </span>
                                    )}
                                </div>
                                <h3 className="mt-1 font-display text-sm leading-snug font-semibold text-slate-900">
                                    {data.name.trim() ||
                                        'Nama Produk Belum Diisi'}
                                </h3>
                                <p className="mt-0.5 truncate font-mono text-[11px] text-slate-400">
                                    /{previewSlug}
                                </p>
                            </div>
                        </div>

                        <dl className="space-y-2.5 border-y border-slate-100 py-3.5 text-xs">
                            <div className="flex items-center justify-between gap-2">
                                <dt className="inline-flex items-center gap-1.5 text-slate-500">
                                    <Globe2
                                        className="h-3.5 w-3.5 text-slate-400"
                                        aria-hidden="true"
                                    />
                                    <span>Destinasi</span>
                                </dt>
                                <dd className="text-right font-medium text-slate-900">
                                    {data.country.trim() || 'Belum diisi'} (
                                    {getRegionScopeLabel(data.region_scope)})
                                </dd>
                            </div>

                            <div className="flex items-center justify-between gap-2">
                                <dt className="text-slate-500">Label Kuota</dt>
                                <dd className="text-right font-medium text-slate-900">
                                    {data.quota_label.trim() || 'Belum diisi'}
                                </dd>
                            </div>

                            <div className="flex items-center justify-between gap-2">
                                <dt className="text-slate-500">Skema Harga</dt>
                                <dd className="text-right font-medium text-slate-900">
                                    {isPackagePricing
                                        ? 'Beli Putus (Paket)'
                                        : 'Sewa Harian'}
                                </dd>
                            </div>

                            {isPackagePricing && data.specs.validity_days && (
                                <div className="flex items-center justify-between gap-2">
                                    <dt className="text-slate-500">
                                        Masa Aktif
                                    </dt>
                                    <dd className="text-right font-medium text-slate-900 tabular-nums">
                                        {data.specs.validity_days} hari
                                    </dd>
                                </div>
                            )}

                            {!isPackagePricing && data.specs.min_days && (
                                <div className="flex items-center justify-between gap-2">
                                    <dt className="text-slate-500">
                                        Minimal Sewa
                                    </dt>
                                    <dd className="text-right font-medium text-slate-900 tabular-nums">
                                        {data.specs.min_days} hari
                                    </dd>
                                </div>
                            )}
                        </dl>

                        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
                            <div className="flex items-baseline justify-between gap-2">
                                <span className="text-xs text-slate-500">
                                    Estimasi Tarif
                                </span>
                                <span className="font-display text-base font-bold text-slate-900 tabular-nums">
                                    {hasValidPrice
                                        ? formatIdr(parsedPrice)
                                        : 'Rp 0'}
                                    <span className="text-xs font-normal text-slate-500">
                                        {isPackagePricing ? '/paket' : '/hari'}
                                    </span>
                                </span>
                            </div>

                            <div className="flex items-center justify-between gap-2 border-t border-slate-200/80 pt-2 text-xs">
                                <span className="inline-flex items-center gap-1.5 text-slate-500">
                                    <ShieldCheck
                                        className="h-3.5 w-3.5 text-sky-700"
                                        aria-hidden="true"
                                    />
                                    <span>Kebijakan Deposit</span>
                                </span>
                                {isPocketWifi ? (
                                    <span className="font-semibold text-amber-800 tabular-nums">
                                        {formatIdr(POCKET_WIFI_DEPOSIT_IDR)}
                                    </span>
                                ) : (
                                    <span className="font-medium text-emerald-700">
                                        Tanpa Deposit
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Kartu Aksi Simpan */}
                <section
                    aria-label="Aksi Penyimpanan"
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                    {errorCount > 0 && (
                        <div
                            role="alert"
                            className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700"
                        >
                            <AlertCircle
                                className="mt-0.5 h-4 w-4 shrink-0"
                                aria-hidden="true"
                            />
                            <span>
                                Terdapat{' '}
                                <strong className="tabular-nums">
                                    {errorCount}
                                </strong>{' '}
                                kolom yang perlu diperbaiki sebelum menyimpan.
                            </span>
                        </div>
                    )}

                    <div className="flex flex-col gap-2.5">
                        <Button
                            type="submit"
                            disabled={processing}
                            className="h-10 w-full rounded-xl bg-[#0C1E35] text-white shadow-xs transition-colors hover:bg-sky-700"
                        >
                            {processing ? (
                                <Spinner className="h-4 w-4" />
                            ) : (
                                <Save className="h-4 w-4" aria-hidden="true" />
                            )}
                            <span>
                                {processing
                                    ? 'Menyimpan...'
                                    : isEditing
                                      ? 'Simpan Perubahan'
                                      : 'Simpan Produk'}
                            </span>
                        </Button>

                        <Button
                            asChild
                            variant="outline"
                            className="h-10 w-full rounded-xl border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                        >
                            <Link href={productsIndex.url()}>Batal</Link>
                        </Button>
                    </div>
                </section>
            </aside>
        </form>
    );
}

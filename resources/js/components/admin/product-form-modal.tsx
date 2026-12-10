import { useForm } from '@inertiajs/react';
import { Cpu, Info, Smartphone, Wifi } from 'lucide-react';
import { useEffect, type FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store, update } from '@/routes/admin/products';
import type { AdminProductItem } from '@/types/admin';
import {
    formatIdr,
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

interface ProductFormModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    product: AdminProductItem | null;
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
                product?.specs?.pricing_mode ??
                (productType === 'pocket_wifi' ? 'daily' : 'package'),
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

export function ProductFormModal({
    open,
    onOpenChange,
    product,
}: ProductFormModalProps) {
    const isEditing = product !== null;

    const { data, setData, post, put, processing, errors, clearErrors, reset } =
        useForm<ProductFormData>(buildInitialData(product));

    useEffect(() => {
        if (open) {
            setData(buildInitialData(product));
            clearErrors();
        }
    }, [open, product]);

    const fieldErrors = errors as Record<string, string | undefined>;
    const parsedPrice = Number.parseInt(data.price_per_day_idr, 10);
    const depositIdr =
        data.type === 'pocket_wifi' ? POCKET_WIFI_DEPOSIT_IDR : 0;

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onOpenChange(false);
            },
        };

        if (isEditing && product) {
            put(update.url(product.id), options);
            return;
        }

        post(store.url(), options);
    };

    const setSpec = (
        key: keyof ProductFormData['specs'],
        value: string,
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

    const availableTierOptions = getTierOptionsForType(data.type);
    const isPackageType = data.type === 'esim' || data.type === 'javasim';

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl border-slate-200 bg-white p-0 sm:max-w-2xl">
                <div className="border-b border-slate-200 px-6 py-5">
                    <DialogHeader className="text-left">
                        <DialogTitle className="font-display text-lg font-semibold text-slate-900">
                            {isEditing
                                ? 'Edit Produk Katalog'
                                : 'Tambah Produk Baru'}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-slate-500">
                            {isEditing
                                ? 'Perbarui detail produk, harga paket/harian, atau spesifikasi teknis. Deposit terkunci otomatis berdasarkan tipe produk.'
                                : 'Tambahkan paket Java eSIM, Pocket WiFi, atau JavaSIM baru ke katalog Storefront JavaMifi Connect.'}
                        </DialogDescription>
                    </DialogHeader>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5 px-6 py-5">
                    {/* Tipe Produk */}
                    <div className="space-y-2">
                        <Label className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
                            Tipe Produk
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
                                <div>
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
                                onClick={() => handleTypeChange('pocket_wifi')}
                                className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                                    data.type === 'pocket_wifi'
                                        ? 'border-sky-600 bg-sky-50/70 ring-1 ring-sky-600'
                                        : 'border-slate-200 bg-white hover:border-slate-300'
                                }`}
                            >
                                <span
                                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                        data.type === 'pocket_wifi'
                                            ? 'bg-sky-700 text-white'
                                            : 'bg-slate-100 text-slate-600'
                                    }`}
                                >
                                    <Wifi
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                </span>
                                <div>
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
                                <div>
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
                            <Label htmlFor="product-name">Nama Produk</Label>
                            <Input
                                id="product-name"
                                value={data.name}
                                onChange={(e) =>
                                    setData('name', e.target.value)
                                }
                                placeholder="Java eSIM Jepang Unlimited"
                                required
                                maxLength={120}
                                className="rounded-xl border-slate-200"
                            />
                            <InputError message={fieldErrors.name} />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="product-slug">
                                Slug URL{' '}
                                <span className="font-normal text-slate-400">
                                    (opsional)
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
                                className="rounded-xl border-slate-200 font-mono text-xs"
                            />
                            <InputError message={fieldErrors.slug} />
                        </div>
                    </div>

                    {/* Negara, Wilayah, Kuota */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div className="space-y-1.5">
                            <Label htmlFor="product-country">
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
                                className="rounded-xl border-slate-200"
                            />
                            <InputError message={fieldErrors.country} />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="product-region-scope">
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
                                className="flex h-9 w-full rounded-xl border border-slate-200 bg-white px-3 py-1 text-sm text-slate-900 shadow-xs transition-colors focus-visible:border-sky-500 focus-visible:ring-2 focus-visible:ring-sky-500/20 focus-visible:outline-none"
                            >
                                <option value="single">Single Country</option>
                                <option value="regional">Regional</option>
                                <option value="global">Global</option>
                            </select>
                            <InputError message={fieldErrors.region_scope} />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="product-quota">Label Kuota</Label>
                            <Input
                                id="product-quota"
                                value={data.quota_label}
                                onChange={(e) =>
                                    setData('quota_label', e.target.value)
                                }
                                placeholder="Unlimited FUP 1GB/hari"
                                required
                                maxLength={80}
                                className="rounded-xl border-slate-200"
                            />
                            <InputError message={fieldErrors.quota_label} />
                        </div>
                    </div>

                    {/* Harga & Info Deposit */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label htmlFor="product-price">
                                {isPackageType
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
                                    setData('price_per_day_idr', e.target.value)
                                }
                                placeholder={isPackageType ? '79000' : '40000'}
                                required
                                className="rounded-xl border-slate-200 tabular-nums"
                            />
                            {Number.isFinite(parsedPrice) &&
                                parsedPrice > 0 && (
                                    <p className="text-xs text-slate-500 tabular-nums">
                                        Tarif:{' '}
                                        <span className="font-medium text-slate-700">
                                            {formatIdr(parsedPrice)}{' '}
                                            {isPackageType
                                                ? '/ paket'
                                                : '/ hari'}
                                        </span>
                                    </p>
                                )}
                            <InputError
                                message={fieldErrors.price_per_day_idr}
                            />
                        </div>

                        <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3">
                            <Info
                                className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
                                aria-hidden="true"
                            />
                            <div className="text-xs leading-relaxed text-slate-600">
                                <p className="font-semibold text-slate-800">
                                    Deposit Otomatis:{' '}
                                    <span className="tabular-nums">
                                        {formatIdr(depositIdr)}
                                    </span>
                                </p>
                                <p className="mt-0.5">
                                    {data.type === 'pocket_wifi'
                                        ? 'Pocket WiFi otomatis menerapkan deposit flat refundable Rp 500.000 di backend.'
                                        : data.type === 'javasim'
                                          ? 'JavaSIM (SIM fisik beli putus) bebas biaya deposit dan tanpa pengembalian kartu.'
                                          : 'Java eSIM bebas biaya deposit dan pengiriman fisik.'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Deskripsi */}
                    <div className="space-y-1.5">
                        <Label htmlFor="product-description">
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
                            className="flex w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs placeholder:text-slate-400 focus-visible:border-sky-500 focus-visible:ring-2 focus-visible:ring-sky-500/20 focus-visible:outline-none"
                        />
                        <InputError message={fieldErrors.description} />
                    </div>

                    {/* Spesifikasi Teknis (JSONB) */}
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                        <p className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
                            Spesifikasi Teknis{' '}
                            <span className="font-normal text-slate-400 normal-case">
                                (opsional, disimpan ke PostgreSQL jsonb)
                            </span>
                        </p>

                        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div className="space-y-1">
                                <Label htmlFor="spec-tier" className="text-xs">
                                    Kelas Paket (Tier)
                                </Label>
                                <select
                                    id="spec-tier"
                                    value={data.specs.tier}
                                    onChange={(e) =>
                                        setSpec('tier', e.target.value)
                                    }
                                    className="flex h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-900 shadow-xs transition-colors focus-visible:border-sky-500 focus-visible:ring-2 focus-visible:ring-sky-500/20 focus-visible:outline-none"
                                >
                                    <option value="">Pilih kelas...</option>
                                    {availableTierOptions.map((tierOption) => (
                                        <option
                                            key={tierOption}
                                            value={tierOption}
                                        >
                                            {tierOption}
                                        </option>
                                    ))}
                                </select>
                                <InputError
                                    message={fieldErrors['specs.tier']}
                                />
                            </div>

                            {isPackageType ? (
                                <div className="space-y-1">
                                    <Label
                                        htmlFor="spec-validity-days"
                                        className="text-xs"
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
                                            setSpec(
                                                'validity_days',
                                                e.target.value,
                                            )
                                        }
                                        placeholder="7"
                                        className="h-9 rounded-lg border-slate-200 bg-white text-xs tabular-nums"
                                    />
                                    <InputError
                                        message={
                                            fieldErrors['specs.validity_days']
                                        }
                                    />
                                </div>
                            ) : (
                                <div className="space-y-1">
                                    <Label
                                        htmlFor="spec-min-days"
                                        className="text-xs"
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
                                        placeholder="3"
                                        className="h-9 rounded-lg border-slate-200 bg-white text-xs tabular-nums"
                                    />
                                    <InputError
                                        message={fieldErrors['specs.min_days']}
                                    />
                                </div>
                            )}

                            <div className="space-y-1">
                                <Label
                                    htmlFor="spec-pricing-mode"
                                    className="text-xs"
                                >
                                    Skema Harga
                                </Label>
                                <Input
                                    id="spec-pricing-mode"
                                    value={
                                        data.specs.pricing_mode === 'package'
                                            ? 'Beli Putus (package)'
                                            : 'Sewa Harian (daily)'
                                    }
                                    readOnly
                                    tabIndex={-1}
                                    className="h-9 rounded-lg border-slate-200 bg-slate-100 text-xs text-slate-600"
                                />
                            </div>
                        </div>

                        <div className="mt-3 space-y-1">
                            <Label
                                htmlFor="spec-coverage-summary"
                                className="text-xs"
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
                                className="h-9 rounded-lg border-slate-200 bg-white text-xs"
                            />
                            <InputError
                                message={fieldErrors['specs.coverage_summary']}
                            />
                        </div>

                        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div className="space-y-1">
                                <Label
                                    htmlFor="spec-network"
                                    className="text-xs"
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
                                    className="h-9 rounded-lg border-slate-200 bg-white text-xs"
                                />
                                <InputError
                                    message={fieldErrors['specs.network']}
                                />
                            </div>

                            <div className="space-y-1">
                                <Label
                                    htmlFor="spec-max-devices"
                                    className="text-xs"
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
                                    placeholder={isPackageType ? '1' : '5'}
                                    className="h-9 rounded-lg border-slate-200 bg-white text-xs tabular-nums"
                                />
                                <InputError
                                    message={fieldErrors['specs.max_devices']}
                                />
                            </div>

                            <div className="space-y-1">
                                <Label
                                    htmlFor="spec-battery"
                                    className="text-xs"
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
                                    placeholder={isPackageType ? '-' : '15'}
                                    className="h-9 rounded-lg border-slate-200 bg-white text-xs tabular-nums"
                                />
                                <InputError
                                    message={fieldErrors['specs.battery_hours']}
                                />
                            </div>
                        </div>

                        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="space-y-1">
                                <Label
                                    htmlFor="spec-activation"
                                    className="text-xs"
                                >
                                    Aktivasi / Pengambilan
                                </Label>
                                <Input
                                    id="spec-activation"
                                    value={data.specs.activation}
                                    onChange={(e) =>
                                        setSpec('activation', e.target.value)
                                    }
                                    placeholder={
                                        data.type === 'javasim'
                                            ? 'Pasang langsung di slot SIM ponsel saat mendarat'
                                            : 'QR Code instan via Email'
                                    }
                                    className="h-9 rounded-lg border-slate-200 bg-white text-xs"
                                />
                                <InputError
                                    message={fieldErrors['specs.activation']}
                                />
                            </div>

                            <div className="space-y-1">
                                <Label htmlFor="spec-fup" className="text-xs">
                                    Kebijakan FUP
                                </Label>
                                <Input
                                    id="spec-fup"
                                    value={data.specs.fup_policy}
                                    onChange={(e) =>
                                        setSpec('fup_policy', e.target.value)
                                    }
                                    placeholder="Kecepatan penuh 1GB/hari, lanjut 512kbps"
                                    className="h-9 rounded-lg border-slate-200 bg-white text-xs"
                                />
                                <InputError
                                    message={fieldErrors['specs.fup_policy']}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Status Aktif */}
                    <div className="flex items-center space-x-2.5">
                        <Checkbox
                            id="product-is-active"
                            checked={data.is_active}
                            onCheckedChange={(checked) =>
                                setData('is_active', checked === true)
                            }
                        />
                        <Label
                            htmlFor="product-is-active"
                            className="cursor-pointer text-sm font-normal text-slate-700"
                        >
                            Tampilkan produk ini secara aktif di Storefront
                            publik
                        </Label>
                    </div>

                    <DialogFooter className="border-t border-slate-200 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={processing}
                            className="rounded-xl border-slate-200"
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="rounded-xl bg-sky-700 text-white hover:bg-sky-600"
                        >
                            {processing && <Spinner />}
                            <span>
                                {processing
                                    ? 'Menyimpan...'
                                    : isEditing
                                      ? 'Simpan Perubahan'
                                      : 'Tambah Produk'}
                            </span>
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

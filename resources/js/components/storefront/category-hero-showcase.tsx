import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    BatteryCharging,
    CheckCircle2,
    Cpu,
    Laptop,
    Signal,
    Smartphone,
    Tablet,
    Wifi,
    Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { checkout } from '@/routes/storefront';
import {
    formatIdr,
    getCountryCode,
    type ProductItem,
} from '@/types/storefront';

export type CategoryShowcaseVariant = 'esim' | 'pocket_wifi' | 'javasim';

export type CategoryHeroShowcaseProps = {
    variant: CategoryShowcaseVariant;
    products?: ProductItem[];
    className?: string;
};

type WifiDeviceMode = '4g' | '5g';
type SimCutSize = 'standard' | 'micro' | 'nano';

interface SimCutMeta {
    readonly id: SimCutSize;
    readonly label: string;
    readonly shortLabel: string;
    readonly dimensions: string;
    readonly compatibility: string;
}

const SIM_CUT_OPTIONS: readonly SimCutMeta[] = [
    {
        id: 'standard',
        label: 'Standard',
        shortLabel: 'Mini / 2FF',
        dimensions: '25 × 15 mm',
        compatibility: 'Ponsel lawas & perangkat M2M ber-slot SIM penuh',
    },
    {
        id: 'micro',
        label: 'Micro',
        shortLabel: 'Micro / 3FF',
        dimensions: '15 × 12 mm',
        compatibility: 'Slot Micro-SIM pada perangkat generasi sebelumnya',
    },
    {
        id: 'nano',
        label: 'Nano SIM',
        shortLabel: 'Nano / 4FF',
        dimensions: '12.3 × 8.8 mm',
        compatibility: 'Standar mayoritas smartphone Android & iPhone',
    },
] as const;

/**
 * Generates deterministic interior data cells for the crisp vector QR graphic
 * so each country selection subtly updates the visual QR matrix.
 */
function buildQrDataModules(seedText: string): readonly [number, number][] {
    let hash = 0;

    for (let i = 0; i < seedText.length; i++) {
        hash = (hash * 31 + seedText.charCodeAt(i)) >>> 0;
    }

    const cells: [number, number][] = [];

    for (let row = 0; row < 13; row++) {
        for (let col = 0; col < 13; col++) {
            const inTopLeft = row < 5 && col < 5;
            const inTopRight = row < 5 && col > 7;
            const inBottomLeft = row > 7 && col < 5;

            if (inTopLeft || inTopRight || inBottomLeft) {
                continue;
            }

            const bit = ((row * 17 + col * 23 + hash) ^ (row * col)) % 5;

            if (bit === 0 || bit === 2) {
                cells.push([col, row]);
            }
        }
    }

    return cells;
}

function EsimHeroShowcase({
    products,
    className,
}: {
    products: ProductItem[];
    className?: string;
}) {
    const featuredProducts = useMemo(() => products.slice(0, 4), [products]);
    const [selectedSlug, setSelectedSlug] = useState<string>(
        () => featuredProducts[0]?.slug ?? '',
    );

    const activeProduct = useMemo(() => {
        if (featuredProducts.length === 0) {
            return null;
        }

        return (
            featuredProducts.find((item) => item.slug === selectedSlug) ??
            featuredProducts[0]
        );
    }, [featuredProducts, selectedSlug]);

    const countryCode = activeProduct
        ? getCountryCode(activeProduct.country, activeProduct.region_scope)
        : 'JP';

    const qrModules = useMemo(
        () => buildQrDataModules(activeProduct?.slug ?? 'javamifi-esim'),
        [activeProduct?.slug],
    );

    const sampleLpa = `LPA:1$rsp.javamifi.com$JM-${countryCode.replace('/', '')}-2026`;

    return (
        <div className={cn('relative', className)}>
            {/* Quick Country Switcher Pills */}
            {featuredProducts.length > 1 && (
                <div
                    role="group"
                    aria-label="Pratinjau cepat negara Java eSIM"
                    className="mb-3 flex flex-wrap items-center gap-2"
                >
                    {featuredProducts.map((product) => {
                        const isSelected = activeProduct?.slug === product.slug;
                        const code = getCountryCode(
                            product.country,
                            product.region_scope,
                        );

                        return (
                            <button
                                key={product.slug}
                                type="button"
                                onClick={() => setSelectedSlug(product.slug)}
                                aria-pressed={isSelected}
                                className={cn(
                                    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all duration-200 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-1 focus-visible:ring-offset-[#0C1E35] focus-visible:outline-none active:scale-[0.97]',
                                    isSelected
                                        ? 'border-amber-300/80 bg-amber-400/20 text-amber-200 shadow-sm shadow-amber-950/30'
                                        : 'border-white/15 bg-[#08172B]/80 text-sky-100/85 hover:border-sky-300/45 hover:text-white',
                                )}
                            >
                                <span
                                    className={cn(
                                        'font-mono text-[10px] font-semibold',
                                        isSelected
                                            ? 'text-amber-300'
                                            : 'text-sky-300/80',
                                    )}
                                >
                                    {code}
                                </span>
                                <span>{product.country}</span>
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Digital eSIM Travel Pass Card */}
            <div className="relative overflow-hidden rounded-2xl border border-sky-300/25 bg-[#08172B] p-6 shadow-2xl shadow-black/30">
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 right-6 left-6 h-0.5 rounded-b-full bg-gradient-to-r from-sky-400/40 via-amber-400 to-sky-400/40"
                />

                {/* Pass Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-300/15 pb-4">
                    <div className="inline-flex items-center gap-2">
                        <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                            <span className="animate-beacon-pulse absolute inline-flex h-full w-full rounded-full bg-emerald-400/70" />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                        </span>
                        <span className="font-mono text-[11px] font-semibold tracking-wider text-emerald-300 uppercase">
                            INSTANT QR READY
                        </span>
                    </div>

                    <div className="inline-flex items-center gap-2 rounded-full border border-sky-300/25 bg-[#0C1E35] px-3 py-1">
                        <span className="font-mono text-xs font-semibold text-amber-300">
                            {countryCode}
                        </span>
                        <span className="text-xs font-medium text-sky-100">
                            {activeProduct?.country ?? 'Jepang'}
                        </span>
                    </div>
                </div>

                {/* Pass Body: Vector QR + Scan Line & Operator Info */}
                <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
                    {/* Crisp Vector QR Code with Smooth Vertical Scan Line */}
                    <div className="relative mx-auto shrink-0 rounded-xl border border-sky-200/30 bg-white p-2.5 shadow-inner sm:mx-0">
                        <div className="relative h-28 w-28 overflow-hidden rounded-lg bg-white">
                            <svg
                                viewBox="0 0 130 130"
                                aria-label={`Ilustrasi QR Code Java eSIM ${activeProduct?.country ?? ''}`}
                                className="h-full w-full"
                            >
                                {/* Top-left Finder */}
                                <rect
                                    x="6"
                                    y="6"
                                    width="34"
                                    height="34"
                                    rx="4"
                                    fill="none"
                                    stroke="#08172B"
                                    strokeWidth="5"
                                />
                                <rect
                                    x="15"
                                    y="15"
                                    width="16"
                                    height="16"
                                    rx="2"
                                    fill="#08172B"
                                />

                                {/* Top-right Finder */}
                                <rect
                                    x="90"
                                    y="6"
                                    width="34"
                                    height="34"
                                    rx="4"
                                    fill="none"
                                    stroke="#08172B"
                                    strokeWidth="5"
                                />
                                <rect
                                    x="99"
                                    y="15"
                                    width="16"
                                    height="16"
                                    rx="2"
                                    fill="#08172B"
                                />

                                {/* Bottom-left Finder */}
                                <rect
                                    x="6"
                                    y="90"
                                    width="34"
                                    height="34"
                                    rx="4"
                                    fill="none"
                                    stroke="#08172B"
                                    strokeWidth="5"
                                />
                                <rect
                                    x="15"
                                    y="99"
                                    width="16"
                                    height="16"
                                    rx="2"
                                    fill="#08172B"
                                />

                                {/* Deterministic Data Modules */}
                                {qrModules.map(([col, row]) => (
                                    <rect
                                        key={`${col}-${row}`}
                                        x={6 + col * 9.2}
                                        y={6 + row * 9.2}
                                        width="6.8"
                                        height="6.8"
                                        rx="1.2"
                                        fill="#0C1E35"
                                    />
                                ))}

                                {/* Center Brand Anchor */}
                                <rect
                                    x="54"
                                    y="54"
                                    width="22"
                                    height="22"
                                    rx="5"
                                    fill="#0284C7"
                                />
                                <circle cx="65" cy="65" r="5" fill="#FBBF24" />
                            </svg>

                            {/* Subtle Vertical Scan Line */}
                            <div
                                aria-hidden="true"
                                className="animate-esim-scan pointer-events-none absolute inset-x-0 top-0 h-[calc(100%-3px)]"
                            >
                                <span className="block h-0.5 w-full bg-gradient-to-r from-sky-400/20 via-sky-500 to-sky-400/20 shadow-[0_0_8px_rgba(14,165,233,0.75)]" />
                            </div>
                        </div>
                    </div>

                    {/* Operator & Quota Details */}
                    <div className="min-w-0 flex-1 space-y-2.5">
                        <p className="truncate text-base font-semibold tracking-tight text-white">
                            {activeProduct?.name ?? 'Java eSIM Travel Pass'}
                        </p>

                        <div className="flex items-start gap-2 text-xs text-sky-100/85">
                            <Signal
                                className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
                                aria-hidden="true"
                            />
                            <span className="leading-snug">
                                {activeProduct?.specs?.network ??
                                    '4G LTE / 5G Operator Lokal Utama'}
                            </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                            <span className="inline-flex items-center rounded-lg border border-sky-300/25 bg-[#0C1E35] px-2.5 py-1 text-xs font-medium text-sky-200 tabular-nums">
                                {activeProduct?.quota_label ??
                                    'Unlimited Data Harian'}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-lg border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-xs font-medium text-amber-200">
                                <Zap
                                    className="h-3.5 w-3.5 text-amber-300"
                                    aria-hidden="true"
                                />
                                <span>Tanpa Return</span>
                            </span>
                        </div>
                    </div>
                </div>

                {/* LPA Code Strip */}
                <div className="mt-5 rounded-xl border border-sky-300/15 bg-[#0C1E35] px-3.5 py-2.5">
                    <p className="text-[10px] font-semibold tracking-wider text-sky-200/70 uppercase">
                        Contoh Kode Aktivasi LPA
                    </p>
                    <p className="mt-0.5 truncate font-mono text-xs text-sky-300">
                        {sampleLpa}
                    </p>
                </div>

                {/* Pass Footer: Starting Price & Direct Wayfinder Checkout Link */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-sky-300/15 pt-4">
                    {activeProduct ? (
                        <>
                            <div>
                                <p className="text-[11px] font-medium text-sky-200/75">
                                    Harga Paket Beli Putus
                                </p>
                                <div className="flex items-baseline gap-1">
                                    <span className="text-xl font-bold tracking-tight text-white tabular-nums">
                                        {formatIdr(
                                            activeProduct.price_per_day_idr,
                                        )}
                                    </span>
                                    <span className="text-xs text-sky-200/80">
                                        /paket
                                    </span>
                                </div>
                            </div>

                            <Link
                                href={checkout(activeProduct.slug)}
                                className="group/btn inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-semibold text-[#0C1E35] shadow-md shadow-amber-950/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-amber-300 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#08172B] focus-visible:outline-none active:scale-[0.98]"
                            >
                                <span>Pesan Paket Ini</span>
                                <ArrowRight
                                    className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-0.5"
                                    aria-hidden="true"
                                />
                            </Link>
                        </>
                    ) : (
                        <p className="text-xs text-sky-200/80">
                            Pilih paket eSIM destinasi Anda di katalog bawah.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}

function PocketWifiHeroShowcase({
    products,
    className,
}: {
    products: ProductItem[];
    className?: string;
}) {
    const [mode, setMode] = useState<WifiDeviceMode>('4g');

    const product4g = useMemo(
        () =>
            products.find(
                (item) =>
                    item.specs?.tier !== 'Ultra 5G' &&
                    ((item.specs?.max_devices ?? 5) <= 5 ||
                        !item.name.toLowerCase().includes('5g')),
            ) ?? products[0],
        [products],
    );

    const product5g = useMemo(
        () =>
            products.find(
                (item) =>
                    item.specs?.tier === 'Ultra 5G' ||
                    (item.specs?.max_devices ?? 0) >= 10 ||
                    item.name.toLowerCase().includes('5g'),
            ) ?? products[0],
        [products],
    );

    const is5g = mode === '5g';
    const activeProduct = is5g ? product5g : product4g;
    const maxDevices = activeProduct?.specs?.max_devices ?? (is5g ? 16 : 5);
    const batteryHours =
        activeProduct?.specs?.battery_hours ?? (is5g ? 15 : 18);

    return (
        <div className={cn('relative', className)}>
            {/* 2-Mode Device Toggle */}
            <div
                role="group"
                aria-label="Pilih mode perangkat Pocket WiFi"
                className="mb-3 grid grid-cols-2 gap-2 rounded-xl border border-sky-300/20 bg-[#08172B]/90 p-1"
            >
                <button
                    type="button"
                    onClick={() => setMode('4g')}
                    aria-pressed={!is5g}
                    className={cn(
                        'rounded-lg px-3 py-2 text-xs font-semibold tabular-nums transition-all duration-200 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:outline-none',
                        !is5g
                            ? 'bg-sky-600 text-white shadow-sm'
                            : 'text-sky-200/80 hover:text-white',
                    )}
                >
                    4G Cloud SIM (5 Device)
                </button>
                <button
                    type="button"
                    onClick={() => setMode('5g')}
                    aria-pressed={is5g}
                    className={cn(
                        'rounded-lg px-3 py-2 text-xs font-semibold tabular-nums transition-all duration-200 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:outline-none',
                        is5g
                            ? 'bg-amber-400 text-[#0C1E35] shadow-sm'
                            : 'text-sky-200/80 hover:text-white',
                    )}
                >
                    Ultra 5G Flagship (16 Device)
                </button>
            </div>

            {/* Cloud SIM 5G Hub Card */}
            <div className="relative overflow-hidden rounded-2xl border border-sky-300/25 bg-[#08172B] p-6 shadow-2xl shadow-black/30">
                <span
                    aria-hidden="true"
                    className={cn(
                        'pointer-events-none absolute top-0 right-6 left-6 h-0.5 rounded-b-full transition-colors duration-300',
                        is5g
                            ? 'bg-gradient-to-r from-amber-400/40 via-amber-400 to-amber-400/40'
                            : 'bg-gradient-to-r from-sky-400/40 via-sky-400 to-sky-400/40',
                    )}
                />

                {/* Hub Status Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-300/15 pb-4">
                    <div className="inline-flex items-center gap-2">
                        <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                            <span
                                className={cn(
                                    'animate-beacon-pulse absolute inline-flex h-full w-full rounded-full',
                                    is5g ? 'bg-amber-400/70' : 'bg-sky-400/70',
                                )}
                            />
                            <span
                                className={cn(
                                    'relative inline-flex h-2 w-2 rounded-full',
                                    is5g ? 'bg-amber-400' : 'bg-sky-400',
                                )}
                            />
                        </span>
                        <span className="font-mono text-[11px] font-semibold tracking-wider text-sky-200 uppercase">
                            {is5g ? 'ULTRA 5G CLOUD SIM' : '4G CLOUD SIM HUB'}
                        </span>
                    </div>

                    <div className="inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-[#0C1E35] px-2.5 py-1 text-xs font-semibold text-amber-300 tabular-nums">
                        <BatteryCharging
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                        />
                        <span>{batteryHours}h Daya</span>
                    </div>
                </div>

                {/* 3 Connected Device Nodes + Curved SVG Flight-Dash Lines + Central Hub */}
                <div className="mt-5">
                    <div className="grid grid-cols-3 gap-2.5">
                        {[
                            { label: 'Smartphone', icon: Smartphone },
                            { label: 'Laptop', icon: Laptop },
                            { label: 'Tablet', icon: Tablet },
                        ].map((device) => {
                            const DeviceIcon = device.icon;

                            return (
                                <div
                                    key={device.label}
                                    className="flex flex-col items-center gap-1.5 rounded-xl border border-sky-300/20 bg-[#0C1E35] px-2 py-2.5 text-center"
                                >
                                    <div className="relative inline-flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/15 text-sky-200">
                                        <DeviceIcon
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                        <span
                                            aria-hidden="true"
                                            className={cn(
                                                'absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full',
                                                is5g
                                                    ? 'bg-amber-400'
                                                    : 'bg-sky-400',
                                            )}
                                        />
                                    </div>
                                    <span className="text-[11px] font-medium text-sky-100">
                                        {device.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>

                    {/* Curved SVG Connection Arcs */}
                    <svg
                        viewBox="0 0 360 64"
                        fill="none"
                        aria-hidden="true"
                        className="my-1 h-12 w-full"
                    >
                        {[
                            'M 60 2 C 60 36, 180 28, 180 62',
                            'M 180 2 L 180 62',
                            'M 300 2 C 300 36, 180 28, 180 62',
                        ].map((d, index) => (
                            <g key={d}>
                                <path
                                    d={d}
                                    stroke={is5g ? '#FBBF24' : '#38BDF8'}
                                    strokeOpacity="0.22"
                                    strokeWidth="1.4"
                                />
                                <path
                                    d={d}
                                    stroke={is5g ? '#FDE047' : '#7DD3FC'}
                                    strokeOpacity="0.85"
                                    strokeWidth="1.8"
                                    strokeDasharray="5 6"
                                    className="animate-flight-dash"
                                    style={{
                                        animationDelay: `${-index * 2.5}s`,
                                    }}
                                />
                            </g>
                        ))}
                        <circle
                            cx="180"
                            cy="60"
                            r="3.5"
                            fill={is5g ? '#FBBF24' : '#38BDF8'}
                        />
                    </svg>

                    {/* Minimalist Central Cloud SIM Modem Unit */}
                    <div className="rounded-2xl border border-sky-300/25 bg-[#0C1E35] px-4 py-3.5 shadow-inner">
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <span
                                    className={cn(
                                        'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border',
                                        is5g
                                            ? 'border-amber-400/40 bg-amber-400/15 text-amber-300'
                                            : 'border-sky-400/35 bg-sky-500/15 text-sky-300',
                                    )}
                                >
                                    <Wifi
                                        className="h-5 w-5"
                                        aria-hidden="true"
                                    />
                                </span>
                                <div>
                                    <p className="text-sm font-semibold text-white">
                                        JavaMifi Cloud SIM
                                    </p>
                                    <p className="text-xs text-sky-200/80 tabular-nums">
                                        Berbagi hingga {maxDevices} Perangkat
                                    </p>
                                </div>
                            </div>

                            {/* 4 Active Signal Bars + Network Generation */}
                            <div className="flex items-end gap-2">
                                <div
                                    aria-label="Sinyal penuh 4 bar"
                                    className="flex items-end gap-1"
                                >
                                    {[8, 12, 16, 20].map((height, idx) => (
                                        <span
                                            key={height}
                                            style={{ height: `${height}px` }}
                                            className={cn(
                                                'w-1.5 rounded-xs transition-colors duration-300',
                                                idx >= 2 && is5g
                                                    ? 'bg-amber-400'
                                                    : is5g
                                                      ? 'bg-amber-300/90'
                                                      : idx >= 2
                                                        ? 'bg-sky-400'
                                                        : 'bg-sky-300/85',
                                            )}
                                        />
                                    ))}
                                </div>
                                <span
                                    className={cn(
                                        'font-mono text-xs font-bold',
                                        is5g
                                            ? 'text-amber-300'
                                            : 'text-sky-300',
                                    )}
                                >
                                    {is5g ? '5G' : '4G'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Hub Footer: Matched Package & Wayfinder Checkout */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-sky-300/15 pt-4">
                    {activeProduct ? (
                        <>
                            <div className="min-w-0">
                                <p className="truncate text-xs font-medium text-sky-200">
                                    {activeProduct.name}
                                </p>
                                <div className="mt-0.5 flex items-baseline gap-1">
                                    <span className="text-xl font-bold tracking-tight text-white tabular-nums">
                                        {formatIdr(
                                            activeProduct.price_per_day_idr,
                                        )}
                                    </span>
                                    <span className="text-xs text-sky-200/80">
                                        /hari
                                    </span>
                                </div>
                            </div>

                            <Link
                                href={checkout(activeProduct.slug)}
                                className={cn(
                                    'group/btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold shadow-md transition-all duration-200 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#08172B] focus-visible:outline-none active:scale-[0.98]',
                                    is5g
                                        ? 'bg-amber-400 text-[#0C1E35] hover:bg-amber-300'
                                        : 'bg-sky-600 text-white hover:bg-sky-500',
                                )}
                            >
                                <span>
                                    Pesan {is5g ? 'Ultra 5G' : 'Cloud SIM 4G'}
                                </span>
                                <ArrowRight
                                    className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-0.5"
                                    aria-hidden="true"
                                />
                            </Link>
                        </>
                    ) : (
                        <p className="text-xs text-sky-200/80">
                            Jelajahi pilihan paket Pocket WiFi di bawah.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}

function JavasimHeroShowcase({
    products = [],
    className,
}: {
    products?: ProductItem[];
    className?: string;
}) {
    const [selectedCut, setSelectedCut] = useState<SimCutSize>('nano');

    const activeCut = useMemo(
        () =>
            SIM_CUT_OPTIONS.find((item) => item.id === selectedCut) ??
            SIM_CUT_OPTIONS[2],
        [selectedCut],
    );

    const featuredProduct = products[0] ?? null;

    return (
        <div className={cn('relative', className)}>
            {/* Triple-Cut SIM Selector */}
            <div
                role="group"
                aria-label="Pilih ukuran Triple-Cut JavaSIM"
                className="mb-3 grid grid-cols-3 gap-2 rounded-xl border border-sky-300/20 bg-[#08172B]/90 p-1"
            >
                {SIM_CUT_OPTIONS.map((option) => {
                    const isSelected = option.id === selectedCut;

                    return (
                        <button
                            key={option.id}
                            type="button"
                            onClick={() => setSelectedCut(option.id)}
                            aria-pressed={isSelected}
                            className={cn(
                                'rounded-lg px-2.5 py-2 text-xs font-semibold transition-all duration-200 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:outline-none',
                                isSelected
                                    ? 'bg-amber-400 text-[#0C1E35] shadow-sm'
                                    : 'text-sky-200/80 hover:text-white',
                            )}
                        >
                            {option.label}
                        </button>
                    );
                })}
            </div>

            {/* Physical Travel SIM Kit Card */}
            <div className="relative overflow-hidden rounded-2xl border border-sky-300/25 bg-[#08172B] p-6 shadow-2xl shadow-black/30">
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 right-6 left-6 h-0.5 rounded-b-full bg-gradient-to-r from-amber-400/30 via-amber-400 to-amber-400/30"
                />

                {/* Card Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-300/15 pb-4">
                    <span className="font-mono text-[11px] font-semibold tracking-wider text-sky-300 uppercase">
                        PREPAID PHYSICAL SIM
                    </span>

                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-400/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                        <CheckCircle2
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                        />
                        <span>Tersedia Online</span>
                    </span>
                </div>

                {/* Triple-Cut Physical SIM Visual */}
                <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:items-center">
                    <div className="w-full max-w-[240px] shrink-0">
                        <svg
                            viewBox="0 0 240 156"
                            aria-label={`Ilustrasi kartu fisik JavaSIM potongan ${activeCut.label}`}
                            className="h-auto w-full drop-shadow-lg"
                        >
                            {/* Carrier Card Base */}
                            <rect
                                x="4"
                                y="4"
                                width="232"
                                height="148"
                                rx="14"
                                fill="#0C1E35"
                                stroke="#38BDF8"
                                strokeOpacity="0.28"
                                strokeWidth="1.5"
                            />

                            {/* Subtle Brand Etching on Left */}
                            <text
                                x="18"
                                y="32"
                                fill="#FFFFFF"
                                fontSize="13"
                                fontWeight="700"
                                fontFamily="Sora, sans-serif"
                            >
                                JavaSIM
                            </text>
                            <text
                                x="18"
                                y="46"
                                fill="#7DD3FC"
                                fontSize="8"
                                fontWeight="600"
                                letterSpacing="1.2"
                                fontFamily="monospace"
                            >
                                TRIPLE-CUT 3-IN-1
                            </text>

                            {/* Standard SIM Cut Frame (Outer) */}
                            <path
                                d="M 102 22 H 210 A 6 6 0 0 1 216 28 V 126 A 6 6 0 0 1 210 132 H 92 A 6 6 0 0 1 86 126 V 38 Z"
                                fill={
                                    selectedCut === 'standard'
                                        ? 'rgba(251, 191, 36, 0.10)'
                                        : 'rgba(14, 49, 86, 0.35)'
                                }
                                stroke={
                                    selectedCut === 'standard'
                                        ? '#FBBF24'
                                        : '#38BDF8'
                                }
                                strokeOpacity={
                                    selectedCut === 'standard' ? 1 : 0.32
                                }
                                strokeWidth={
                                    selectedCut === 'standard' ? 2.2 : 1.1
                                }
                                strokeDasharray={
                                    selectedCut === 'standard'
                                        ? undefined
                                        : '4 3'
                                }
                            />

                            {/* Micro SIM Cut Frame (Middle) */}
                            <path
                                d="M 116 34 H 198 A 5 5 0 0 1 203 39 V 115 A 5 5 0 0 1 198 120 H 106 A 5 5 0 0 1 101 115 V 48 Z"
                                fill={
                                    selectedCut === 'micro'
                                        ? 'rgba(251, 191, 36, 0.12)'
                                        : 'transparent'
                                }
                                stroke={
                                    selectedCut === 'micro'
                                        ? '#FBBF24'
                                        : '#7DD3FC'
                                }
                                strokeOpacity={
                                    selectedCut === 'micro' ? 1 : 0.35
                                }
                                strokeWidth={
                                    selectedCut === 'micro' ? 2.2 : 1.1
                                }
                                strokeDasharray={
                                    selectedCut === 'micro' ? undefined : '4 3'
                                }
                            />

                            {/* Nano SIM Cut Frame (Inner) */}
                            <path
                                d="M 127 46 H 188 A 4 4 0 0 1 192 50 V 104 A 4 4 0 0 1 188 108 H 118 A 4 4 0 0 1 114 104 V 57 Z"
                                fill={
                                    selectedCut === 'nano'
                                        ? 'rgba(251, 191, 36, 0.14)'
                                        : 'transparent'
                                }
                                stroke={
                                    selectedCut === 'nano'
                                        ? '#FBBF24'
                                        : '#BAE6FD'
                                }
                                strokeOpacity={selectedCut === 'nano' ? 1 : 0.4}
                                strokeWidth={selectedCut === 'nano' ? 2.2 : 1.1}
                            />

                            {/* Precision Gold Contact Chip */}
                            <g>
                                <rect
                                    x="126"
                                    y="55"
                                    width="54"
                                    height="44"
                                    rx="6"
                                    fill="#FBBF24"
                                />
                                <rect
                                    x="128"
                                    y="57"
                                    width="50"
                                    height="40"
                                    rx="4.5"
                                    fill="#F59E0B"
                                />
                                {/* Contact Pad Grid */}
                                <g
                                    stroke="#78350F"
                                    strokeOpacity="0.65"
                                    strokeWidth="1.2"
                                    fill="none"
                                >
                                    <line x1="144" y1="57" x2="144" y2="97" />
                                    <line x1="162" y1="57" x2="162" y2="97" />
                                    <line x1="128" y1="70" x2="144" y2="70" />
                                    <line x1="128" y1="84" x2="144" y2="84" />
                                    <line x1="162" y1="70" x2="178" y2="70" />
                                    <line x1="162" y1="84" x2="178" y2="84" />
                                    <rect
                                        x="144"
                                        y="66"
                                        width="18"
                                        height="22"
                                        rx="3"
                                        fill="#FCD34D"
                                    />
                                </g>
                            </g>

                            {/* Bottom Left Info */}
                            <text
                                x="18"
                                y="122"
                                fill="#94A3B8"
                                fontSize="7.5"
                                fontFamily="monospace"
                            >
                                NON-ESIM READY
                            </text>
                            <text
                                x="18"
                                y="135"
                                fill="#FBBF24"
                                fontSize="9.5"
                                fontWeight="600"
                                fontFamily="monospace"
                            >
                                {activeCut.dimensions}
                            </text>
                        </svg>
                    </div>

                    {/* Selected Size Detail */}
                    <div className="min-w-0 flex-1 space-y-2.5">
                        <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/35 bg-amber-400/10 px-2.5 py-1 text-xs font-semibold text-amber-300 tabular-nums">
                            <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                                {activeCut.label} ({activeCut.shortLabel})
                            </span>
                        </div>

                        <p className="text-sm font-semibold text-white tabular-nums">
                            Dimensi Potongan: {activeCut.dimensions}
                        </p>

                        <p className="text-xs leading-relaxed text-sky-100/80">
                            {activeCut.compatibility}
                        </p>
                    </div>
                </div>

                {/* Footer Strip */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-sky-300/15 pt-4">
                    {featuredProduct ? (
                        <>
                            <div className="min-w-0">
                                <p className="truncate text-[11px] font-medium text-sky-200/75">
                                    {featuredProduct.name}
                                </p>
                                <div className="flex items-baseline gap-1">
                                    <span className="text-xl font-bold tracking-tight text-white tabular-nums">
                                        {formatIdr(
                                            featuredProduct.price_per_day_idr,
                                        )}
                                    </span>
                                    <span className="text-xs text-sky-200/80">
                                        /paket • Tanpa deposit
                                    </span>
                                </div>
                            </div>

                            <Link
                                href={checkout(featuredProduct.slug)}
                                className="group/btn inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-semibold text-[#0C1E35] shadow-md shadow-amber-950/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-amber-300 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#08172B] focus-visible:outline-none active:scale-[0.98]"
                            >
                                <span>Pesan Paket Ini</span>
                                <ArrowRight
                                    className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-0.5"
                                    aria-hidden="true"
                                />
                            </Link>
                        </>
                    ) : (
                        <>
                            <span className="text-xs text-sky-200/85">
                                Prabayar Beli Putus &bull; Tanpa Return
                            </span>
                            <span className="font-mono text-[11px] font-semibold text-amber-300">
                                SIAP KIRIM
                            </span>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

export function CategoryHeroShowcase(props: CategoryHeroShowcaseProps) {
    const products = props.products ?? [];

    if (props.variant === 'esim') {
        return (
            <EsimHeroShowcase products={products} className={props.className} />
        );
    }

    if (props.variant === 'pocket_wifi') {
        return (
            <PocketWifiHeroShowcase
                products={products}
                className={props.className}
            />
        );
    }

    return (
        <JavasimHeroShowcase products={products} className={props.className} />
    );
}

import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    BatteryCharging,
    Cpu,
    Globe,
    ShieldCheck,
    Signal,
    Smartphone,
    Truck,
    Users,
    Wifi,
    Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { checkout } from '@/routes/storefront';
import {
    formatIdr,
    getCountryCode,
    getRegionScopeLabel,
    isPackageProduct,
    type ProductItem,
    type ProductType,
} from '@/types/storefront';

interface ProductCardProps {
    product: ProductItem;
}

function getTierBadgeStyle(tier: string, isFlagship: boolean): string {
    if (isFlagship) {
        return 'rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-[#0C1E35]';
    }

    if (tier === '4G Plus' || tier === 'MAX' || tier === 'Regional') {
        return 'rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-sky-800';
    }

    return 'rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-slate-700';
}

function getTypeHeaderMeta(type: ProductType, isFlagship: boolean) {
    switch (type) {
        case 'esim':
            return {
                label: 'Java eSIM',
                icon: Smartphone,
                badgeClass: isFlagship
                    ? 'border-sky-400/35 bg-sky-400/15 text-sky-200'
                    : 'border-sky-200 bg-sky-100/80 text-sky-800',
            };
        case 'pocket_wifi':
            return {
                label: 'Pocket WiFi',
                icon: Wifi,
                badgeClass: isFlagship
                    ? 'border-white/20 bg-white/10 text-white'
                    : 'border-[#0C1E35]/20 bg-[#0C1E35] text-white',
            };
        case 'javasim':
            return {
                label: 'JavaSIM',
                icon: Cpu,
                badgeClass: isFlagship
                    ? 'border-amber-400/40 bg-amber-400/15 text-amber-200'
                    : 'border-amber-200 bg-amber-50 text-amber-800',
            };
    }
}

export function ProductCard({ product }: ProductCardProps) {
    const isEsim = product.type === 'esim';
    const isJavasim = product.type === 'javasim';
    const isPocketWifi = product.type === 'pocket_wifi';
    const isPackage = isPackageProduct(product);
    const countryCode = getCountryCode(product.country, product.region_scope);
    const scopeLabel = getRegionScopeLabel(product.region_scope);
    const specs = product.specs ?? {};
    const tier = specs.tier;
    const isFlagship =
        tier === 'Ultra 5G' || tier === 'ULTRA' || tier === 'Plus';
    const minDays = specs.min_days ?? 3;
    const validityDays = specs.validity_days;
    const typeMeta = getTypeHeaderMeta(product.type, isFlagship);
    const TypeIcon = typeMeta.icon;

    const maxDevicesLabel = isJavasim
        ? '1 Perangkat (SIM Fisik)'
        : specs.max_devices === 1 || (isEsim && !specs.max_devices)
          ? '1 Perangkat (eSIM)'
          : `Hingga ${specs.max_devices ?? 5} Perangkat`;

    const formattedPrice = formatIdr(product.price_per_day_idr);

    return (
        <article
            className={cn(
                'group flex h-full flex-col overflow-hidden rounded-2xl bg-white transition-all duration-300 ease-out hover:-translate-y-1 motion-reduce:transform-none',
                isFlagship
                    ? 'border border-t-2 border-amber-300/80 border-t-amber-400 shadow-md shadow-slate-900/5 hover:shadow-xl hover:shadow-sky-950/10'
                    : 'border border-slate-200 shadow-xs hover:border-sky-300 hover:shadow-lg hover:shadow-sky-950/5',
            )}
        >
            {/* Bagian 1: Header Destinasi & Tier */}
            <header
                className={cn(
                    'flex items-start justify-between gap-3 px-6 py-4',
                    isFlagship
                        ? 'bg-[#0C1E35] text-white'
                        : 'border-b border-slate-100 bg-sky-50/70 text-slate-900',
                )}
            >
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        <span
                            className={cn(
                                'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold',
                                typeMeta.badgeClass,
                            )}
                        >
                            <TypeIcon
                                className="h-3 w-3 shrink-0"
                                aria-hidden="true"
                            />
                            <span>{typeMeta.label}</span>
                        </span>
                        <p
                            className={cn(
                                'font-mono text-xs font-bold tracking-widest uppercase',
                                isFlagship ? 'text-amber-300' : 'text-sky-700',
                            )}
                        >
                            {countryCode}
                        </p>
                    </div>
                    <p
                        className={cn(
                            'mt-1.5 truncate text-sm font-medium',
                            isFlagship ? 'text-sky-100' : 'text-slate-700',
                        )}
                    >
                        {product.country} &bull; {scopeLabel}
                    </p>
                </div>

                {tier && (
                    <span
                        className={cn(
                            'shrink-0',
                            getTierBadgeStyle(tier, isFlagship),
                        )}
                    >
                        {tier}
                    </span>
                )}
            </header>

            {/* Bagian 2: Body & Price Spotlight */}
            <div className="flex flex-1 flex-col p-6">
                <h3 className="text-lg font-bold tracking-tight text-slate-900">
                    {product.name}
                </h3>

                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600">
                    {product.description}
                </p>

                {/* Blok Price & Quota Spotlight */}
                <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/90 p-3.5">
                    <div className="animate-catalog-fade-in">
                        <div className="flex flex-wrap items-baseline gap-1.5">
                            <span className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                                {formattedPrice}
                            </span>
                            <span className="text-sm font-normal text-slate-500">
                                {isPackage ? '/paket' : '/hari'}
                            </span>
                        </div>

                        <p className="mt-1 text-xs font-medium text-slate-500 tabular-nums">
                            {isPackage
                                ? validityDays
                                    ? `${validityDays} Hari • Beli Putus`
                                    : 'Beli Putus'
                                : `Min. sewa ${minDays} hari`}
                        </p>
                    </div>

                    <p className="mt-2.5 border-t border-slate-200/70 pt-2 text-xs font-semibold text-sky-800 tabular-nums">
                        {product.quota_label}
                    </p>
                </div>

                {/* 3 Baris Spesifikasi Ringkas */}
                <dl className="mt-4 space-y-2.5 text-sm text-slate-700">
                    <div className="flex items-start gap-2.5">
                        <Signal
                            className="mt-0.5 h-4 w-4 shrink-0 text-sky-600"
                            aria-hidden="true"
                        />
                        <dd className="min-w-0 leading-snug">
                            {specs.network ?? 'Jaringan operator lokal'}
                        </dd>
                    </div>

                    <div className="flex items-start gap-2.5">
                        <Users
                            className="mt-0.5 h-4 w-4 shrink-0 text-sky-600"
                            aria-hidden="true"
                        />
                        <dd className="leading-snug tabular-nums">
                            {maxDevicesLabel}
                        </dd>
                    </div>

                    <div className="flex items-start gap-2.5">
                        {specs.battery_hours ? (
                            <>
                                <BatteryCharging
                                    className="mt-0.5 h-4 w-4 shrink-0 text-sky-600"
                                    aria-hidden="true"
                                />
                                <dd className="leading-snug tabular-nums">
                                    Baterai hingga {specs.battery_hours} jam
                                </dd>
                            </>
                        ) : (
                            <>
                                <Zap
                                    className="mt-0.5 h-4 w-4 shrink-0 text-sky-600"
                                    aria-hidden="true"
                                />
                                <dd className="leading-snug">
                                    {specs.activation ??
                                        (isJavasim
                                            ? 'Pasang langsung di slot SIM ponsel saat mendarat'
                                            : 'Instan via QR Code (LPA)')}
                                </dd>
                            </>
                        )}
                    </div>
                </dl>

                {specs.coverage_summary && (
                    <div className="mt-3 flex items-center gap-2 rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600">
                        <Globe
                            className="h-4 w-4 shrink-0 text-sky-600"
                            aria-hidden="true"
                        />
                        <span
                            className="line-clamp-1"
                            title={specs.coverage_summary}
                        >
                            {specs.coverage_summary}
                        </span>
                    </div>
                )}

                {/* Bagian 3: Footer Kartu */}
                <div className="mt-auto pt-5">
                    <div className="mb-3">
                        {isPocketWifi && product.deposit_idr > 0 ? (
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 tabular-nums">
                                <ShieldCheck
                                    className="h-4 w-4 shrink-0"
                                    aria-hidden="true"
                                />
                                <span>
                                    Deposit Refundable{' '}
                                    {formatIdr(product.deposit_idr)}
                                </span>
                            </span>
                        ) : isJavasim ? (
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                                <Truck
                                    className="h-4 w-4 shrink-0 text-sky-700"
                                    aria-hidden="true"
                                />
                                <span>Pengiriman Kartu Fisik</span>
                            </span>
                        ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700">
                                <Zap
                                    className="h-4 w-4 shrink-0"
                                    aria-hidden="true"
                                />
                                <span>Aktivasi Digital Instan</span>
                            </span>
                        )}
                    </div>

                    <Link
                        href={checkout(product.slug)}
                        className={cn(
                            'group/cta inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.98]',
                            isFlagship
                                ? 'bg-gradient-to-b from-amber-300 to-amber-400 text-[#0C1E35] hover:from-amber-200 hover:to-amber-300'
                                : 'bg-sky-700 text-white hover:bg-sky-600',
                        )}
                    >
                        <span>Pesan Sekarang</span>
                        <ArrowRight
                            className="h-4 w-4 transition-transform duration-200 group-hover/cta:translate-x-1"
                            aria-hidden="true"
                        />
                    </Link>
                </div>
            </div>
        </article>
    );
}

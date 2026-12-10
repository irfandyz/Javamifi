import { Link } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowLeft,
    Building2,
    CheckCircle2,
    ChevronDown,
    Cpu,
    GalleryHorizontalEnd,
    Globe,
    LayoutGrid,
    MapPin,
    QrCode,
    RotateCcw,
    Search,
    ShieldCheck,
    Smartphone,
    Truck,
    Wifi,
    X,
    type LucideIcon,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
    CategoryBridgeCard,
    CategoryHeroBackdrop,
    CategoryHeroWave,
    CategoryShowcaseParallax,
} from '@/components/storefront/category-hero-layers';
import { CategoryHeroShowcase } from '@/components/storefront/category-hero-showcase';
import { ProductCard } from '@/components/storefront/product-card';
import { ProductCarousel } from '@/components/storefront/product-carousel';
import { Reveal } from '@/components/storefront/reveal';
import { cn } from '@/lib/utils';
import { home } from '@/routes';
import { esim, javasim, pocketWifi } from '@/routes/storefront';
import {
    formatIdr,
    type ProductItem,
    type ProductType,
    type RegionScope,
} from '@/types/storefront';

type RegionFilter = 'all' | RegionScope;

const REGION_OPTIONS: readonly { value: RegionFilter; label: string }[] = [
    { value: 'all', label: 'Semua Cakupan' },
    { value: 'single', label: 'Single Country' },
    { value: 'regional', label: 'Regional' },
    { value: 'global', label: 'Global' },
];

const POCKET_WIFI_TIERS = ['4G Savvy', '4G Plus', 'Ultra 5G'] as const;
const ESIM_TIERS = ['GO', 'MAX', 'ULTRA'] as const;
const JAVASIM_TIERS = ['Domestik', 'Single', 'Plus', 'Regional'] as const;

export interface CategoryHighlightMetric {
    readonly label: string;
    readonly value: string;
    readonly description: string;
    readonly icon: LucideIcon;
}

interface ProductCategoryViewProps {
    categoryType: ProductType;
    products: ProductItem[];
    initialSearch?: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    catalogTitle: string;
    catalogDescription: string;
    highlights: readonly [
        CategoryHighlightMetric,
        CategoryHighlightMetric,
        CategoryHighlightMetric,
    ];
}

export function ProductCategoryView({
    categoryType,
    products,
    initialSearch = '',
    eyebrow,
    title,
    subtitle,
    catalogTitle,
    catalogDescription,
    highlights,
}: ProductCategoryViewProps) {
    const [searchQuery, setSearchQuery] = useState(initialSearch);
    const [regionScope, setRegionScope] = useState<RegionFilter>('all');
    const [countryFilter, setCountryFilter] = useState<string>('all');
    const [tierFilter, setTierFilter] = useState<string>('all');
    const [viewMode, setViewMode] = useState<'carousel' | 'grid'>('carousel');

    const countryOptions = useMemo(() => {
        const counts = new Map<string, number>();

        for (const product of products) {
            const trimmed = product.country.trim();
            if (trimmed !== '') {
                counts.set(trimmed, (counts.get(trimmed) ?? 0) + 1);
            }
        }

        return Array.from(counts.entries()).map(([country, count]) => ({
            country,
            count,
        }));
    }, [products]);

    const tierOptions =
        categoryType === 'pocket_wifi'
            ? POCKET_WIFI_TIERS
            : categoryType === 'esim'
              ? ESIM_TIERS
              : JAVASIM_TIERS;

    const filteredProducts = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return products.filter((product) => {
            if (regionScope !== 'all' && product.region_scope !== regionScope) {
                return false;
            }

            if (countryFilter !== 'all' && product.country !== countryFilter) {
                return false;
            }

            if (tierFilter !== 'all' && product.specs?.tier !== tierFilter) {
                return false;
            }

            if (query !== '') {
                const searchable = [
                    product.name,
                    product.country,
                    product.quota_label,
                    product.specs?.tier ?? '',
                    product.specs?.coverage_summary ?? '',
                    product.specs?.network ?? '',
                ]
                    .join(' ')
                    .toLowerCase();

                if (!searchable.includes(query)) {
                    return false;
                }
            }

            return true;
        });
    }, [products, regionScope, countryFilter, tierFilter, searchQuery]);

    const hasActiveFilters =
        regionScope !== 'all' ||
        countryFilter !== 'all' ||
        tierFilter !== 'all' ||
        searchQuery.trim() !== '';

    const handleResetFilters = () => {
        setRegionScope('all');
        setCountryFilter('all');
        setTierFilter('all');
        setSearchQuery('');
    };

    const cheapestDailyIdr = useMemo(() => {
        if (products.length === 0) {
            return null;
        }

        return Math.min(...products.map((item) => item.price_per_day_idr));
    }, [products]);

    const scrollToCatalog = () => {
        const element = document.getElementById('daftar-paket');
        element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const isPocketWifi = categoryType === 'pocket_wifi';
    const isEsim = categoryType === 'esim';

    return (
        <>
            {/* Dedicated Split Asymmetric Category Hero */}
            <section className="relative overflow-hidden bg-gradient-to-br from-[#0C1E35] via-[#0E3156] to-[#0369A1] text-white">
                <CategoryHeroBackdrop />

                <div className="relative mx-auto max-w-7xl px-4 pt-10 pb-28 sm:px-6 sm:pt-12 sm:pb-32 lg:px-8 lg:pt-14 lg:pb-36">
                    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
                        {/* Left Column: Navigation, Editorial Copy & Tactile CTA */}
                        <div className="lg:col-span-7">
                            <Link
                                href={home()}
                                className="inline-flex items-center gap-2 rounded-xl text-sm font-medium text-sky-200 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1E35] focus-visible:outline-none"
                            >
                                <ArrowLeft
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                                <span>Kembali ke Beranda</span>
                            </Link>

                            <div
                                className="animate-hero-enter mt-6 inline-flex flex-wrap items-center gap-3"
                                style={{ animationDelay: '0ms' }}
                            >
                                <span
                                    aria-hidden="true"
                                    className="h-px w-8 bg-amber-400"
                                />
                                <span className="text-[11px] font-semibold tracking-[0.18em] text-sky-300 uppercase">
                                    {eyebrow}
                                </span>
                            </div>

                            <h1
                                className="animate-hero-enter mt-3 text-3xl leading-[1.15] font-bold tracking-tight text-white sm:text-4xl lg:text-[2.75rem]"
                                style={{ animationDelay: '80ms' }}
                            >
                                {title}
                            </h1>

                            <p
                                className="animate-hero-enter mt-4 max-w-2xl text-base leading-relaxed text-sky-100/90 sm:text-lg"
                                style={{ animationDelay: '160ms' }}
                            >
                                {subtitle}
                            </p>

                            <div
                                className="animate-hero-enter mt-7 flex flex-wrap items-center gap-4"
                                style={{ animationDelay: '220ms' }}
                            >
                                <button
                                    type="button"
                                    onClick={scrollToCatalog}
                                    className="group relative inline-flex h-12 shrink-0 items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-b from-amber-300 to-amber-400 px-6 text-sm font-semibold text-[#0C1E35] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_10px_24px_-6px_rgba(251,191,36,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:from-amber-200 hover:to-amber-300 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1E35] focus-visible:outline-none active:translate-y-0 active:scale-[0.98]"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                                    />
                                    <span className="relative">
                                        Lihat Paket Aktif
                                    </span>
                                    <ArrowDown
                                        className="relative h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5"
                                        aria-hidden="true"
                                    />
                                </button>

                                {cheapestDailyIdr !== null && (
                                    <p className="text-sm font-medium text-sky-100 tabular-nums">
                                        Mulai dari{' '}
                                        <span className="font-semibold text-amber-300">
                                            {formatIdr(cheapestDailyIdr)}
                                        </span>
                                        <span className="text-sky-200/80">
                                            {isPocketWifi
                                                ? '/hari • Min. sewa 3 hari'
                                                : '/paket'}
                                        </span>
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Right Column: Interactive Category Visual Showcase */}
                        <div className="lg:col-span-5">
                            <CategoryShowcaseParallax>
                                <CategoryHeroShowcase
                                    variant={categoryType}
                                    products={products}
                                />
                            </CategoryShowcaseParallax>
                        </div>
                    </div>
                </div>

                <CategoryHeroWave />
            </section>

            {/* Overlapping Highlight Metrics Bridge Card */}
            <CategoryBridgeCard highlights={highlights} />

            {/* Filter Bar & Product Grid */}
            <section
                id="daftar-paket"
                className="scroll-mt-20 overflow-x-clip bg-slate-50/80 pt-12 pb-14 sm:pt-14 sm:pb-16 lg:pt-16"
            >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <Reveal variant="up" delayMs={0}>
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                            <div>
                                <p className="text-xs font-semibold tracking-wider text-sky-700 uppercase">
                                    Daftar Paket Aktif
                                </p>
                                <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                                    {catalogTitle}
                                </h2>
                                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-base">
                                    {catalogDescription}
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                                <p className="text-sm font-medium text-slate-500 tabular-nums">
                                    Menampilkan{' '}
                                    <span className="font-semibold text-slate-900">
                                        {filteredProducts.length}
                                    </span>{' '}
                                    dari{' '}
                                    <span className="font-semibold text-slate-900">
                                        {products.length}
                                    </span>{' '}
                                    paket
                                </p>

                                <div
                                    role="group"
                                    aria-label="Mode tampilan katalog"
                                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-xs"
                                >
                                    <button
                                        type="button"
                                        onClick={() => setViewMode('carousel')}
                                        aria-pressed={viewMode === 'carousel'}
                                        className={cn(
                                            'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1 focus-visible:outline-none',
                                            viewMode === 'carousel'
                                                ? 'bg-[#0C1E35] text-white shadow-xs'
                                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                                        )}
                                    >
                                        <GalleryHorizontalEnd
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                        <span>Slide</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setViewMode('grid')}
                                        aria-pressed={viewMode === 'grid'}
                                        className={cn(
                                            'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1 focus-visible:outline-none',
                                            viewMode === 'grid'
                                                ? 'bg-[#0C1E35] text-white shadow-xs'
                                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                                        )}
                                    >
                                        <LayoutGrid
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                        <span>Grid</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </Reveal>

                    {/* Unified Travel Command Bar */}
                    <Reveal variant="up" delayMs={70}>
                        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-2 shadow-md shadow-slate-900/5">
                            <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
                                {/* 1. Segmented Tier Control (Kiri) */}
                                <div
                                    role="group"
                                    aria-label="Filter Kelas Paket"
                                    className="inline-flex shrink-0 flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1"
                                >
                                    <button
                                        type="button"
                                        onClick={() => setTierFilter('all')}
                                        aria-pressed={tierFilter === 'all'}
                                        className={cn(
                                            'rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1 focus-visible:outline-none active:scale-[0.98]',
                                            tierFilter === 'all'
                                                ? 'bg-[#0C1E35] text-white shadow-xs'
                                                : 'text-slate-700 hover:bg-white/70 hover:text-slate-900',
                                        )}
                                    >
                                        Semua
                                    </button>

                                    {tierOptions.map((tier) => (
                                        <button
                                            key={tier}
                                            type="button"
                                            onClick={() => setTierFilter(tier)}
                                            aria-pressed={tierFilter === tier}
                                            className={cn(
                                                'rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1 focus-visible:outline-none active:scale-[0.98]',
                                                tierFilter === tier
                                                    ? 'bg-[#0C1E35] text-white shadow-xs'
                                                    : 'text-slate-700 hover:bg-white/70 hover:text-slate-900',
                                            )}
                                        >
                                            {tier}
                                        </button>
                                    ))}
                                </div>

                                {/* 2. Divider Vertikal Halus (Desktop) */}
                                <div
                                    aria-hidden="true"
                                    className="hidden h-7 w-px shrink-0 bg-slate-200 lg:block"
                                />

                                {/* 3. Integrated Search Input (Tengah) */}
                                <div className="relative min-w-0 flex-1">
                                    <Search
                                        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                                        aria-hidden="true"
                                    />
                                    <label
                                        htmlFor="category-search-input"
                                        className="sr-only"
                                    >
                                        Cari paket, negara, atau operator
                                    </label>
                                    <input
                                        id="category-search-input"
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) =>
                                            setSearchQuery(e.target.value)
                                        }
                                        placeholder="Cari negara tujuan, kelas paket, atau operator..."
                                        className="h-10 w-full rounded-xl bg-transparent pr-8 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                                    />
                                    {searchQuery !== '' && (
                                        <button
                                            type="button"
                                            onClick={() => setSearchQuery('')}
                                            aria-label="Hapus kata kunci pencarian"
                                            className="absolute top-1/2 right-2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none"
                                        >
                                            <X
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                        </button>
                                    )}
                                </div>

                                {/* 4. 2 Compact Selector Pills (Kanan) */}
                                <div className="flex flex-col gap-2 sm:flex-row sm:items-center lg:shrink-0">
                                    {/* Selector Destinasi */}
                                    <div className="relative flex-1 rounded-xl border border-slate-200 bg-slate-50 transition-colors focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20 hover:border-sky-300 sm:flex-initial">
                                        <MapPin
                                            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-sky-700"
                                            aria-hidden="true"
                                        />
                                        <select
                                            aria-label="Pilih destinasi"
                                            value={countryFilter}
                                            onChange={(e) =>
                                                setCountryFilter(e.target.value)
                                            }
                                            className="h-10 w-full cursor-pointer appearance-none rounded-xl bg-transparent pr-8 pl-9 text-xs font-semibold text-slate-800 tabular-nums focus:outline-none"
                                        >
                                            <option value="all">
                                                Semua Destinasi
                                            </option>
                                            {countryOptions.map(
                                                ({ country, count }) => (
                                                    <option
                                                        key={country}
                                                        value={country}
                                                    >
                                                        {country} ({count})
                                                    </option>
                                                ),
                                            )}
                                        </select>
                                        <ChevronDown
                                            className="pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 text-slate-500"
                                            aria-hidden="true"
                                        />
                                    </div>

                                    {/* Selector Cakupan Wilayah */}
                                    <div className="relative flex-1 rounded-xl border border-slate-200 bg-slate-50 transition-colors focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20 hover:border-sky-300 sm:flex-initial">
                                        <Globe
                                            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-sky-700"
                                            aria-hidden="true"
                                        />
                                        <select
                                            aria-label="Pilih cakupan wilayah"
                                            value={regionScope}
                                            onChange={(e) =>
                                                setRegionScope(
                                                    e.target
                                                        .value as RegionFilter,
                                                )
                                            }
                                            className="h-10 w-full cursor-pointer appearance-none rounded-xl bg-transparent pr-8 pl-9 text-xs font-semibold text-slate-800 focus:outline-none"
                                        >
                                            {REGION_OPTIONS.map((option) => (
                                                <option
                                                    key={option.value}
                                                    value={option.value}
                                                >
                                                    {option.label}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown
                                            className="pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 text-slate-500"
                                            aria-hidden="true"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Reveal>

                    {/* Active Filter Summary Strip */}
                    {hasActiveFilters && (
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                            <span className="text-xs font-medium text-slate-500">
                                Filter aktif:
                            </span>

                            {tierFilter !== 'all' && (
                                <button
                                    type="button"
                                    onClick={() => setTierFilter('all')}
                                    aria-label={`Hapus filter kelas ${tierFilter}`}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-white px-3 py-1 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:border-sky-400 hover:text-sky-700 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none"
                                >
                                    <span>Kelas: {tierFilter}</span>
                                    <X
                                        className="h-4 w-4 text-slate-400"
                                        aria-hidden="true"
                                    />
                                </button>
                            )}

                            {searchQuery.trim() !== '' && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery('')}
                                    aria-label={`Hapus filter pencarian ${searchQuery.trim()}`}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-white px-3 py-1 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:border-sky-400 hover:text-sky-700 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none"
                                >
                                    <span>
                                        Cari: &ldquo;{searchQuery.trim()}&rdquo;
                                    </span>
                                    <X
                                        className="h-4 w-4 text-slate-400"
                                        aria-hidden="true"
                                    />
                                </button>
                            )}

                            {countryFilter !== 'all' && (
                                <button
                                    type="button"
                                    onClick={() => setCountryFilter('all')}
                                    aria-label={`Hapus filter destinasi ${countryFilter}`}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-white px-3 py-1 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:border-sky-400 hover:text-sky-700 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none"
                                >
                                    <span>Destinasi: {countryFilter}</span>
                                    <X
                                        className="h-4 w-4 text-slate-400"
                                        aria-hidden="true"
                                    />
                                </button>
                            )}

                            {regionScope !== 'all' && (
                                <button
                                    type="button"
                                    onClick={() => setRegionScope('all')}
                                    aria-label="Hapus filter cakupan wilayah"
                                    className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-white px-3 py-1 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:border-sky-400 hover:text-sky-700 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none"
                                >
                                    <span>
                                        Cakupan:{' '}
                                        {REGION_OPTIONS.find(
                                            (option) =>
                                                option.value === regionScope,
                                        )?.label ?? regionScope}
                                    </span>
                                    <X
                                        className="h-4 w-4 text-slate-400"
                                        aria-hidden="true"
                                    />
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-400 hover:bg-white hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none"
                            >
                                <RotateCcw
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                                <span>Reset Semua</span>
                            </button>
                        </div>
                    )}

                    {/* Grid / Empty State */}
                    {filteredProducts.length === 0 ? (
                        <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs sm:p-10">
                            <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-500">
                                <Search
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                />
                            </div>
                            <h3 className="mt-4 text-lg font-semibold text-slate-900">
                                Tidak ada paket yang cocok dengan filter Anda
                            </h3>
                            <p className="mt-2 text-sm text-slate-600">
                                Coba ubah kata kunci pencarian atau pilih
                                cakupan wilayah lainnya untuk melihat semua
                                paket yang tersedia.
                            </p>
                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sky-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-sky-600 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none"
                            >
                                <RotateCcw
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                                <span>Reset Filter</span>
                            </button>
                        </div>
                    ) : viewMode === 'carousel' ? (
                        <Reveal variant="up" delayMs={100} className="mt-6">
                            <ProductCarousel products={filteredProducts} />
                        </Reveal>
                    ) : (
                        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {filteredProducts.map((product, index) => (
                                <Reveal
                                    key={product.id}
                                    variant="up"
                                    delayMs={Math.min((index % 3) * 70, 140)}
                                    className="h-full"
                                >
                                    <ProductCard product={product} />
                                </Reveal>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Category-Specific Operational & Activation Guide */}
            <section className="overflow-x-clip border-t border-slate-200 bg-slate-50 py-14 sm:py-16">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {isPocketWifi ? (
                        <>
                            <Reveal variant="up" delayMs={0}>
                                <div className="max-w-2xl">
                                    <div className="inline-flex items-center gap-3">
                                        <span
                                            aria-hidden="true"
                                            className="h-px w-8 bg-amber-400"
                                        />
                                        <p className="text-xs font-semibold tracking-wider text-sky-700 uppercase">
                                            Panduan Logistik &amp; Deposit
                                        </p>
                                    </div>
                                    <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                                        Pengambilan Mudah &amp; Deposit
                                        Transparan
                                    </h2>
                                    <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                                        Setiap penyewaan Pocket WiFi didukung
                                        proses serah terima fleksibel dan
                                        pengembalian deposit penuh setelah
                                        perjalanan selesai.
                                    </p>
                                </div>
                            </Reveal>

                            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                                <Reveal
                                    variant="up"
                                    delayMs={0}
                                    className="h-full"
                                >
                                    <div className="h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                                            <Building2
                                                className="h-5 w-5"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <h3 className="mt-4 text-lg font-semibold text-slate-900">
                                            Airport Pickup 24 Jam
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                            Ambil langsung perangkat Anda di
                                            booth resmi JavaMifi Bandara
                                            Soekarno-Hatta (Terminal 2 &amp;
                                            Terminal 3 Keberangkatan
                                            Internasional) kapan saja, 24 jam
                                            setiap hari.
                                        </p>
                                    </div>
                                </Reveal>

                                <Reveal
                                    variant="up"
                                    delayMs={90}
                                    className="h-full"
                                >
                                    <div className="h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                                            <Truck
                                                className="h-5 w-5"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <h3 className="mt-4 text-lg font-semibold text-slate-900">
                                            Kurir H-1 ke Alamat Anda
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                            Pilih metode Home Delivery saat
                                            checkout agar modem dikirim ke rumah
                                            atau kantor Anda pada H-1 sebelum
                                            jadwal keberangkatan.
                                        </p>
                                    </div>
                                </Reveal>

                                <Reveal
                                    variant="up"
                                    delayMs={180}
                                    className="h-full"
                                >
                                    <div className="h-full rounded-2xl border border-amber-200 bg-amber-50/60 p-6 shadow-xs">
                                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                                            <ShieldCheck
                                                className="h-5 w-5"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <h3 className="mt-4 text-lg font-semibold text-slate-900 tabular-nums">
                                            Deposit Refundable Rp 500.000
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-slate-700">
                                            Dikenakan deposit flat{' '}
                                            <span className="font-semibold tabular-nums">
                                                Rp 500.000
                                            </span>{' '}
                                            saat pemesanan. Dana dikembalikan
                                            penuh setelah perangkat dikembalikan
                                            via booth bandara, kurir, atau gerai
                                            mitra.
                                        </p>
                                    </div>
                                </Reveal>
                            </div>
                        </>
                    ) : isEsim ? (
                        <>
                            <Reveal variant="up" delayMs={0}>
                                <div className="max-w-2xl">
                                    <div className="inline-flex items-center gap-3">
                                        <span
                                            aria-hidden="true"
                                            className="h-px w-8 bg-amber-400"
                                        />
                                        <p className="text-xs font-semibold tracking-wider text-sky-700 uppercase">
                                            Panduan Perangkat &amp; Aktivasi
                                        </p>
                                    </div>
                                    <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                                        Siap Online dalam Hitungan Menit
                                    </h2>
                                    <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                                        Pastikan smartphone Anda mendukung eSIM,
                                        lalu aktifkan paket perjalanan Anda
                                        melalui 3 langkah ringkas berikut.
                                    </p>
                                </div>
                            </Reveal>

                            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
                                <Reveal
                                    variant="up"
                                    delayMs={0}
                                    className="h-full lg:col-span-5"
                                >
                                    <div className="h-full rounded-2xl border border-sky-200 bg-white p-6 shadow-xs">
                                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-700 text-white">
                                            <Smartphone
                                                className="h-5 w-5"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <h3 className="mt-4 text-lg font-semibold text-slate-900">
                                            Cek Kompatibilitas eSIM
                                        </h3>
                                        <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-600">
                                            <li className="flex items-start gap-2.5">
                                                <CheckCircle2
                                                    className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
                                                    aria-hidden="true"
                                                />
                                                <span>
                                                    Tekan{' '}
                                                    <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-semibold text-slate-900">
                                                        *#06#
                                                    </code>{' '}
                                                    di ponsel Anda—jika muncul
                                                    nomor <strong>EID</strong>,
                                                    perangkat mendukung eSIM.
                                                </span>
                                            </li>
                                            <li className="flex items-start gap-2.5">
                                                <CheckCircle2
                                                    className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
                                                    aria-hidden="true"
                                                />
                                                <span>
                                                    Pastikan smartphone tidak
                                                    terkunci oleh operator
                                                    tertentu (
                                                    <em>carrier-unlocked</em>).
                                                </span>
                                            </li>
                                            <li className="flex items-start gap-2.5">
                                                <CheckCircle2
                                                    className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
                                                    aria-hidden="true"
                                                />
                                                <span>
                                                    Mendukung iPhone XS/XR ke
                                                    atas serta perangkat
                                                    flagship Android modern.
                                                </span>
                                            </li>
                                        </ul>
                                    </div>
                                </Reveal>

                                <Reveal
                                    variant="up"
                                    delayMs={90}
                                    className="h-full lg:col-span-7"
                                >
                                    <div className="h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                                        <div className="flex items-center gap-3">
                                            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                                                <QrCode
                                                    className="h-5 w-5"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            <h3 className="text-lg font-semibold text-slate-900">
                                                3 Langkah Aktivasi QR Instan
                                            </h3>
                                        </div>

                                        <ol className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                                            <li className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-sky-700 font-mono text-xs font-semibold text-white tabular-nums">
                                                    1
                                                </span>
                                                <p className="mt-3 text-sm font-semibold text-slate-900">
                                                    Terima Kode QR
                                                </p>
                                                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                                    Kode QR &amp; LPA dikirim
                                                    otomatis ke email dan
                                                    halaman status setelah
                                                    bayar.
                                                </p>
                                            </li>
                                            <li className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-sky-700 font-mono text-xs font-semibold text-white tabular-nums">
                                                    2
                                                </span>
                                                <p className="mt-3 text-sm font-semibold text-slate-900">
                                                    Pindai di Pengaturan
                                                </p>
                                                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                                    Buka Pengaturan &gt; Seluler
                                                    &gt; Tambah eSIM, lalu
                                                    pindai QR atau tempel kode
                                                    LPA.
                                                </p>
                                            </li>
                                            <li className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                                                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-sky-700 font-mono text-xs font-semibold text-white tabular-nums">
                                                    3
                                                </span>
                                                <p className="mt-3 text-sm font-semibold text-slate-900">
                                                    Nyalakan Roaming
                                                </p>
                                                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                                    Aktifkan Data Roaming pada
                                                    profil eSIM saat mendarat
                                                    untuk langsung terhubung.
                                                </p>
                                            </li>
                                        </ol>
                                    </div>
                                </Reveal>
                            </div>
                        </>
                    ) : (
                        <>
                            <Reveal variant="up" delayMs={0}>
                                <div className="max-w-2xl">
                                    <div className="inline-flex items-center gap-3">
                                        <span
                                            aria-hidden="true"
                                            className="h-px w-8 bg-amber-400"
                                        />
                                        <p className="text-xs font-semibold tracking-wider text-sky-700 uppercase">
                                            Panduan Pengiriman &amp; Pemasangan
                                        </p>
                                    </div>
                                    <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                                        Kartu Fisik Prabayar Tanpa Deposit &amp;
                                        Tanpa Return
                                    </h2>
                                    <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                                        JavaSIM hadir dengan skema beli putus
                                        untuk ponsel non-eSIM. Pilih pengambilan
                                        bandara atau kurir H-1, lalu pasang
                                        kartu saat tiba di negara tujuan.
                                    </p>
                                </div>
                            </Reveal>

                            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
                                <Reveal
                                    variant="up"
                                    delayMs={0}
                                    className="h-full"
                                >
                                    <div className="h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                                            <Building2
                                                className="h-5 w-5"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <h3 className="mt-4 text-lg font-semibold text-slate-900">
                                            Airport Pickup 24 Jam
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                            Ambil kartu fisik JavaSIM Anda di
                                            booth resmi JavaMifi Bandara
                                            Soekarno-Hatta (Terminal 2 &amp;
                                            Terminal 3) sebelum penerbangan
                                            Anda.
                                        </p>
                                    </div>
                                </Reveal>

                                <Reveal
                                    variant="up"
                                    delayMs={90}
                                    className="h-full"
                                >
                                    <div className="h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                                            <Truck
                                                className="h-5 w-5"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <h3 className="mt-4 text-lg font-semibold text-slate-900">
                                            Home Delivery Kurir H-1
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                            Pilih metode Home Delivery saat
                                            checkout agar kartu Triple-Cut SIM
                                            dikirim ke alamat rumah atau kantor
                                            Anda sebelum berangkat.
                                        </p>
                                    </div>
                                </Reveal>

                                <Reveal
                                    variant="up"
                                    delayMs={180}
                                    className="h-full"
                                >
                                    <div className="h-full rounded-2xl border border-sky-200 bg-sky-50/70 p-6 shadow-xs">
                                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-700 text-white">
                                            <Cpu
                                                className="h-5 w-5"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <h3 className="mt-4 text-lg font-semibold text-slate-900">
                                            Beli Putus &amp; Tanpa Return
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-slate-700">
                                            Bebas biaya deposit dan tidak perlu
                                            mengembalikan kartu setelah pulang.
                                            Cukup pasang di slot SIM ponsel saat
                                            mendarat dan aktifkan Data Roaming.
                                        </p>
                                    </div>
                                </Reveal>
                            </div>
                        </>
                    )}

                    {/* Cross-Navigation Banner */}
                    <Reveal variant="scale" delayMs={80}>
                        <div className="mt-12 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
                            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                                <div>
                                    <p className="text-xs font-semibold tracking-wider text-sky-700 uppercase">
                                        Jelajahi Solusi Lainnya
                                    </p>
                                    <h3 className="mt-1 text-xl font-semibold tracking-tight text-slate-900">
                                        Butuh Opsi Konektivitas yang Berbeda?
                                    </h3>
                                    <p className="mt-1 max-w-2xl text-sm text-slate-600">
                                        {isPocketWifi
                                            ? 'Bepergian sendiri dan ingin aktivasi QR instan tanpa membawa perangkat? Atau gunakan ponsel non-eSIM dengan JavaSIM.'
                                            : isEsim
                                              ? 'Berangkat bersama keluarga atau rombongan hingga 16 perangkat? Cek Pocket WiFi, atau pilih JavaSIM untuk ponsel non-eSIM.'
                                              : 'Perangkat Anda sudah mendukung eSIM atau berangkat bersama rombongan hingga 16 perangkat? Cek pilihan Java eSIM atau Pocket WiFi.'}
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center gap-3">
                                    {!isPocketWifi && (
                                        <Link
                                            href={pocketWifi()}
                                            className="inline-flex items-center gap-2 rounded-xl bg-[#0C1E35] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        >
                                            <Wifi
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                            <span>Lihat Pocket WiFi</span>
                                        </Link>
                                    )}

                                    {!isEsim && (
                                        <Link
                                            href={esim()}
                                            className="inline-flex items-center gap-2 rounded-xl bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-600 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        >
                                            <Smartphone
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                            <span>Lihat Paket Java eSIM</span>
                                        </Link>
                                    )}

                                    {(isPocketWifi || isEsim) && (
                                        <Link
                                            href={javasim()}
                                            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-sky-300 hover:bg-white hover:text-sky-700 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        >
                                            <Cpu
                                                className="h-4 w-4 text-sky-700"
                                                aria-hidden="true"
                                            />
                                            <span>Lihat Paket JavaSIM</span>
                                        </Link>
                                    )}
                                </div>
                            </div>
                        </div>
                    </Reveal>
                </div>
            </section>
        </>
    );
}

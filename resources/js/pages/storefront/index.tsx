import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle2,
    Cpu,
    Globe,
    Headphones,
    MapPin,
    PackageSearch,
    Receipt,
    RotateCcw,
    Search,
    ShieldCheck,
    Signal,
    Smartphone,
    Wifi,
    Zap,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { ComparisonSection } from '@/components/storefront/comparison-section';
import { HeroRotatingHeadline } from '@/components/storefront/hero-rotating-headline';
import { HeroWorldMap } from '@/components/storefront/hero-world-map';
import { ProductCard } from '@/components/storefront/product-card';
import { ProductCarousel } from '@/components/storefront/product-carousel';
import { Reveal } from '@/components/storefront/reveal';
import GuestLayout from '@/layouts/guest-layout';
import { cn } from '@/lib/utils';
import { esim, javasim, pocketWifi } from '@/routes/storefront';
import {
    formatIdr,
    type ProductItem,
    type StorefrontIndexProps,
} from '@/types/storefront';

const QUICK_DESTINATIONS = [
    'Jepang',
    'Korea Selatan',
    'Asia Tenggara',
    'Eropa',
    'Arab Saudi',
    'Global',
] as const;

const TRUST_METRICS = [
    {
        label: 'Cakupan Global',
        value: '200+ Negara',
        description: 'Jaringan operator lokal terbaik',
        icon: Globe,
    },
    {
        label: 'Aktivasi & Pickup',
        value: '24 Jam',
        description: 'eSIM QR instan atau Booth Bandara',
        icon: Zap,
    },
    {
        label: 'Cloud SIM & 5G',
        value: '16 Perangkat',
        description: 'Satu koneksi untuk seluruh rombongan',
        icon: Signal,
    },
] as const;

const HOW_IT_WORKS_STEPS = [
    {
        step: '01',
        title: 'Pilih Destinasi & Paket',
        description:
            'Bandingkan solusi Pocket WiFi, Java eSIM, dan JavaSIM sesuai negara tujuan, jenis ponsel, dan durasi perjalanan Anda.',
        icon: MapPin,
    },
    {
        step: '02',
        title: 'Bayar Aman via DOKU',
        description:
            'Selesaikan pembayaran lewat Virtual Account, QRIS, atau Kartu Kredit tanpa perlu membuat akun terlebih dahulu.',
        icon: Receipt,
    },
    {
        step: '03',
        title: 'Terima QR / Kode Pickup Otomatis',
        description:
            'Kode aktivasi eSIM atau kode booking pengambilan langsung dikirim ke email serta halaman lacak pesanan Anda.',
        icon: PackageSearch,
    },
] as const;

function getCheapestDailyPrice(
    products: ProductItem[],
    type: ProductItem['type'],
): number | null {
    const matching = products.filter((item) => item.type === type);

    if (matching.length === 0) {
        return null;
    }

    return Math.min(...matching.map((item) => item.price_per_day_idr));
}

function StorefrontContent({ products }: StorefrontIndexProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [highlightedDestination, setHighlightedDestination] = useState<
        string | null
    >(null);

    const trimmedQuery = searchQuery.trim();
    const isSearching = trimmedQuery !== '';

    const pocketWifiProducts = useMemo(
        () => products.filter((item) => item.type === 'pocket_wifi'),
        [products],
    );

    const esimProducts = useMemo(
        () => products.filter((item) => item.type === 'esim'),
        [products],
    );

    const javasimProducts = useMemo(
        () => products.filter((item) => item.type === 'javasim'),
        [products],
    );

    const cheapestPocketWifiIdr = useMemo(
        () => getCheapestDailyPrice(products, 'pocket_wifi'),
        [products],
    );

    const cheapestEsimIdr = useMemo(
        () => getCheapestDailyPrice(products, 'esim'),
        [products],
    );

    const cheapestJavasimIdr = useMemo(
        () => getCheapestDailyPrice(products, 'javasim'),
        [products],
    );

    const searchMatches = useMemo(() => {
        if (!isSearching) {
            return [];
        }

        const query = trimmedQuery.toLowerCase();

        return products.filter((product) => {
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

            return searchable.includes(query);
        });
    }, [products, isSearching, trimmedQuery]);

    const scrollToCatalog = () => {
        const element = document.getElementById('katalog');
        element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const handleHeroSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        scrollToCatalog();
    };

    const handleQuickDestinationClick = (destination: string) => {
        setSearchQuery(destination);
        scrollToCatalog();
    };

    const handleResetSearch = () => {
        setSearchQuery('');
    };

    return (
        <>
            {/* Immersive Global Travel Hero */}
            <section className="relative overflow-hidden bg-gradient-to-br from-[#0C1E35] via-[#0E3156] to-[#0369A1] text-white">
                {/* Radial Ocean Depth Glow (Pure Ocean Sky, zero purple/indigo) */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                        background:
                            'radial-gradient(62% 72% at 82% 24%, rgba(14, 165, 233, 0.16) 0%, rgba(14, 165, 233, 0) 68%)',
                    }}
                />

                <div className="relative mx-auto max-w-7xl px-4 pt-14 pb-24 sm:px-6 sm:pt-18 sm:pb-28 lg:px-8 lg:pt-20 lg:pb-32">
                    <div className="relative lg:grid lg:grid-cols-12 lg:items-center lg:gap-6">
                        <div className="relative z-10 lg:col-span-6">
                            <div
                                className="animate-hero-enter inline-flex flex-wrap items-center gap-3"
                                style={{ animationDelay: '0ms' }}
                            >
                                <span
                                    aria-hidden="true"
                                    className="h-px w-8 bg-amber-400"
                                />
                                <span className="text-[11px] font-semibold tracking-[0.18em] text-sky-300 uppercase">
                                    Global Travel Connectivity
                                </span>
                                <span
                                    aria-hidden="true"
                                    className="h-3 w-px bg-white/25"
                                />
                                <span className="text-[11px] font-medium tracking-[0.12em] text-sky-100/80 uppercase tabular-nums">
                                    200+ Negara &amp; Destinasi
                                </span>
                            </div>

                            <HeroRotatingHeadline />

                            <form
                                onSubmit={handleHeroSearchSubmit}
                                className="animate-hero-enter mt-7 flex flex-col gap-3 sm:flex-row"
                                style={{ animationDelay: '240ms' }}
                            >
                                <div className="relative flex-1">
                                    <Search
                                        className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400"
                                        aria-hidden="true"
                                    />
                                    <label
                                        htmlFor="hero-destination-search"
                                        className="sr-only"
                                    >
                                        Cari negara tujuan
                                    </label>
                                    <input
                                        id="hero-destination-search"
                                        type="search"
                                        value={searchQuery}
                                        onChange={(e) =>
                                            setSearchQuery(e.target.value)
                                        }
                                        placeholder="Cari negara tujuan (Jepang, Korea, Eropa, Umrah...)"
                                        className="h-12 w-full rounded-xl border border-white/20 bg-white pr-4 pl-11 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1E35] focus-visible:outline-none"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="group relative inline-flex h-12 shrink-0 items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-b from-amber-300 to-amber-400 px-6 text-sm font-semibold text-[#0C1E35] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_10px_24px_-6px_rgba(251,191,36,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:from-amber-200 hover:to-amber-300 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1E35] focus-visible:outline-none active:translate-y-0 active:scale-[0.98]"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                                    />
                                    <span className="relative">
                                        Jelajahi Paket
                                    </span>
                                    <ArrowRight
                                        className="relative h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                                        aria-hidden="true"
                                    />
                                </button>
                            </form>

                            <div
                                className="animate-hero-enter mt-4 flex flex-wrap items-center gap-2"
                                style={{ animationDelay: '320ms' }}
                            >
                                <span className="text-xs font-medium text-sky-200">
                                    Destinasi populer:
                                </span>
                                {QUICK_DESTINATIONS.map(
                                    (destination, index) => {
                                        const isHighlighted =
                                            highlightedDestination ===
                                            destination;

                                        return (
                                            <button
                                                key={destination}
                                                type="button"
                                                style={{
                                                    animationDelay: `${index * 450}ms`,
                                                }}
                                                onMouseEnter={() =>
                                                    setHighlightedDestination(
                                                        destination,
                                                    )
                                                }
                                                onMouseLeave={() =>
                                                    setHighlightedDestination(
                                                        null,
                                                    )
                                                }
                                                onFocus={() =>
                                                    setHighlightedDestination(
                                                        destination,
                                                    )
                                                }
                                                onBlur={() =>
                                                    setHighlightedDestination(
                                                        null,
                                                    )
                                                }
                                                onClick={() =>
                                                    handleQuickDestinationClick(
                                                        destination,
                                                    )
                                                }
                                                className={cn(
                                                    'animate-chip-float rounded-full border px-3 py-1 text-xs font-medium transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-300/70 hover:bg-amber-400/15 hover:text-amber-200 hover:shadow-sm hover:shadow-sky-950/30 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:outline-none active:scale-[0.97]',
                                                    isHighlighted
                                                        ? 'border-amber-300/80 bg-amber-400/15 text-amber-200'
                                                        : 'border-white/20 bg-white/10 text-sky-50',
                                                )}
                                            >
                                                {destination}
                                            </button>
                                        );
                                    },
                                )}
                            </div>
                        </div>

                        {/* Interactive Dotted World Map + Flight Arcs from Jakarta (CGK) */}
                        <HeroWorldMap
                            products={products}
                            highlightedDestination={highlightedDestination}
                            onHoverDestination={setHighlightedDestination}
                            onSelectDestination={handleQuickDestinationClick}
                            className="pointer-events-none absolute inset-x-0 top-6 opacity-35 lg:pointer-events-auto lg:static lg:col-span-6 lg:-mr-6 lg:opacity-100"
                        />
                    </div>
                </div>

                {/* Symmetrical Curved Transition into Catalog */}
                <svg
                    aria-hidden="true"
                    viewBox="0 0 1440 120"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute right-0 -bottom-px left-0 h-14 w-full fill-current text-white sm:h-20 lg:h-24"
                >
                    <path d="M0,24 C360,112 1080,112 1440,24 L1440,120 L0,120 Z" />
                </svg>
            </section>

            {/* Overlapping Trust Metrics Bridge Card */}
            <div className="flow-root overflow-x-clip bg-white">
                <div className="relative z-20 mx-auto -mt-12 max-w-5xl px-4 sm:-mt-16 sm:px-6 lg:px-8">
                    <div
                        className="animate-hero-enter grid grid-cols-1 divide-y divide-slate-200 rounded-2xl border border-t-2 border-slate-200 border-t-amber-400 bg-white shadow-xl shadow-slate-900/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0"
                        style={{ animationDelay: '400ms' }}
                    >
                        {TRUST_METRICS.map((metric) => {
                            const Icon = metric.icon;

                            return (
                                <div
                                    key={metric.label}
                                    className="px-6 py-5 transition-colors first:rounded-t-2xl last:rounded-b-2xl hover:bg-slate-50/70 sm:px-7 sm:py-6 sm:first:rounded-l-2xl sm:first:rounded-tr-none sm:last:rounded-r-2xl sm:last:rounded-bl-none"
                                >
                                    <div className="flex items-center gap-2">
                                        <Icon
                                            className="h-4 w-4 shrink-0 text-sky-700"
                                            aria-hidden="true"
                                        />
                                        <span className="text-[11px] font-semibold tracking-wider text-sky-700 uppercase">
                                            {metric.label}
                                        </span>
                                    </div>
                                    <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-3xl">
                                        {metric.value}
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                        {metric.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Section #katalog — 3 Solusi Konektivitas JavaMifi (+ Instant Hero Search Panel) */}
            <section
                id="katalog"
                className="scroll-mt-20 bg-white pt-12 pb-14 sm:pt-14 sm:pb-16 lg:pt-16 lg:pb-20"
            >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Instant Hero Search Results Panel (only rendered when searching) */}
                    {isSearching && (
                        <div className="animate-catalog-fade-in mb-12 rounded-2xl border border-sky-200 bg-slate-50 p-6 sm:p-8">
                            <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center">
                                <div>
                                    <p className="text-xs font-semibold tracking-wider text-sky-700 uppercase">
                                        Pencarian Cepat Destinasi
                                    </p>
                                    <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
                                        Hasil Pencarian Paket untuk &lsquo;
                                        {trimmedQuery}&rsquo;
                                    </h2>
                                    <p className="mt-1 text-sm text-slate-600 tabular-nums">
                                        Ditemukan{' '}
                                        <span className="font-semibold text-slate-900">
                                            {searchMatches.length}
                                        </span>{' '}
                                        paket yang cocok di katalog JavaMifi.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleResetSearch}
                                    className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-sky-300 hover:text-sky-700 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none sm:self-auto"
                                >
                                    <RotateCcw
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                    <span>Reset Pencarian</span>
                                </button>
                            </div>

                            {searchMatches.length > 1 ? (
                                <div className="mt-6">
                                    <ProductCarousel products={searchMatches} />
                                </div>
                            ) : searchMatches.length === 1 ? (
                                <div className="mx-auto mt-6 max-w-md">
                                    <ProductCard product={searchMatches[0]} />
                                </div>
                            ) : (
                                <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center">
                                    <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                                        <Search
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                        />
                                    </div>
                                    <h3 className="mt-3 text-base font-semibold text-slate-900">
                                        Destinasi &lsquo;{trimmedQuery}&rsquo;
                                        belum ditemukan
                                    </h3>
                                    <p className="mt-1.5 text-sm text-slate-600">
                                        Coba kata kunci negara lain atau pilih
                                        paket Global yang mencakup 200+ negara.
                                    </p>
                                    <div className="mt-5 flex flex-wrap justify-center gap-3">
                                        <Link
                                            href={pocketWifi({
                                                query: { q: 'Global' },
                                            })}
                                            className="inline-flex items-center gap-2 rounded-xl bg-sky-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-600"
                                        >
                                            <span>
                                                Lihat Pocket WiFi Global
                                            </span>
                                            <ArrowRight
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={handleResetSearch}
                                            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:border-sky-300 hover:text-sky-700"
                                        >
                                            <span>
                                                Tampilkan 3 Solusi Utama
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Section Header: 3 Solusi Konektivitas JavaMifi */}
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                        <div className="max-w-2xl">
                            <div className="inline-flex items-center gap-3">
                                <span
                                    aria-hidden="true"
                                    className="h-px w-8 bg-amber-400"
                                />
                                <p className="text-xs font-semibold tracking-wider text-sky-700 uppercase">
                                    3 Pilar Produk Utama
                                </p>
                            </div>
                            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                                3 Solusi Konektivitas JavaMifi
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                                Pilih perangkat atau SIM perjalanan yang paling
                                sesuai dengan jumlah pelancong, jenis ponsel,
                                dan gaya perjalanan Anda.
                            </p>
                        </div>

                        <p className="text-xs font-medium text-slate-500 tabular-nums sm:text-sm">
                            {pocketWifiProducts.length} paket Pocket WiFi &bull;{' '}
                            {esimProducts.length} paket Java eSIM &bull;{' '}
                            {javasimProducts.length} paket JavaSIM aktif
                        </p>
                    </div>

                    {/* 3 Showcase Pillar Cards */}
                    <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
                        {/* Pillar 1: Pocket WiFi (4G & Ultra 5G) */}
                        <Reveal delayMs={0} className="h-full">
                            <article className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all duration-300 ease-out hover:-translate-y-1 hover:border-sky-300 hover:shadow-xl hover:shadow-sky-950/5 sm:p-7">
                                <div className="flex items-center justify-between gap-3">
                                    <span className="inline-flex items-center rounded-full bg-[#0C1E35] px-3 py-1 text-xs font-semibold text-white tabular-nums">
                                        01 &bull; Keluarga &amp; Rombongan
                                    </span>
                                    <span className="text-xs font-semibold text-slate-500 tabular-nums">
                                        {pocketWifiProducts.length} Paket
                                    </span>
                                </div>

                                <div className="mt-5 flex items-center gap-3">
                                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
                                        <Wifi
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div>
                                        <h3 className="text-xl font-semibold tracking-tight text-slate-900">
                                            Pocket WiFi (4G &amp; Ultra 5G)
                                        </h3>
                                        <p className="text-xs font-medium text-slate-500">
                                            Modem Portabel Cloud SIM
                                        </p>
                                    </div>
                                </div>

                                <p className="mt-4 text-base leading-snug font-semibold text-slate-900">
                                    Satu Modem untuk Rombongan, Koneksi Stabil
                                    Hingga 16 Perangkat
                                </p>

                                <ul className="mt-5 flex-1 space-y-3 text-sm text-slate-700">
                                    <li className="flex items-start gap-2.5">
                                        <CheckCircle2
                                            className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
                                            aria-hidden="true"
                                        />
                                        <span className="tabular-nums">
                                            Sewa harian minimal 3 hari dengan
                                            baterai 15–20 jam seharian
                                        </span>
                                    </li>
                                    <li className="flex items-start gap-2.5">
                                        <CheckCircle2
                                            className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            Auto-switch operator terbaik
                                            berteknologi Cloud SIM
                                        </span>
                                    </li>
                                    <li className="flex items-start gap-2.5">
                                        <CheckCircle2
                                            className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
                                            aria-hidden="true"
                                        />
                                        <span className="tabular-nums">
                                            Pickup Bandara 24 Jam (Soetta) atau
                                            Kurir H-1
                                        </span>
                                    </li>
                                </ul>

                                <div className="mt-6 border-t border-slate-100 pt-5">
                                    {cheapestPocketWifiIdr !== null && (
                                        <div className="mb-4">
                                            <p className="text-xs font-medium text-slate-500">
                                                Mulai dari
                                            </p>
                                            <div className="mt-0.5 flex items-baseline gap-1">
                                                <span className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                                                    {formatIdr(
                                                        cheapestPocketWifiIdr,
                                                    )}
                                                </span>
                                                <span className="text-sm text-slate-500">
                                                    /hari
                                                </span>
                                            </div>
                                            <p className="mt-1 text-xs font-medium text-slate-500 tabular-nums">
                                                Min. sewa 3 hari • Deposit Rp
                                                500.000
                                            </p>
                                        </div>
                                    )}

                                    <Link
                                        href={pocketWifi()}
                                        className="group/cta inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0C1E35] px-4 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-slate-800 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.98]"
                                    >
                                        <span>Jelajahi Paket Pocket WiFi</span>
                                        <ArrowRight
                                            className="h-4 w-4 transition-transform duration-200 group-hover/cta:translate-x-1"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </div>
                            </article>
                        </Reveal>

                        {/* Pillar 2: Java eSIM (Highlighted Popular Option) */}
                        <Reveal delayMs={70} className="h-full">
                            <article className="group relative flex h-full flex-col rounded-2xl border border-t-2 border-sky-200 border-t-amber-400 bg-gradient-to-b from-sky-50/70 via-white to-white p-6 shadow-md shadow-sky-950/10 transition-all duration-300 ease-out hover:-translate-y-1 hover:border-sky-300 hover:border-t-amber-400 hover:shadow-xl hover:shadow-sky-950/10 sm:p-7">
                                <div className="flex items-center justify-between gap-3">
                                    <span className="inline-flex items-center rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 tabular-nums">
                                        02 &bull; Solo Traveler (Terlaris)
                                    </span>
                                    <span className="text-xs font-semibold text-sky-700 tabular-nums">
                                        {esimProducts.length} Paket
                                    </span>
                                </div>

                                <div className="mt-5 flex items-center gap-3">
                                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-700 text-white">
                                        <Smartphone
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div>
                                        <h3 className="text-xl font-semibold tracking-tight text-slate-900">
                                            Java eSIM
                                        </h3>
                                        <p className="text-xs font-medium text-sky-700">
                                            Profil Digital Instan (LPA / QR)
                                        </p>
                                    </div>
                                </div>

                                <p className="mt-4 text-base leading-snug font-semibold text-slate-900">
                                    Scan QR Langsung Aktif, Tanpa Ganti Kartu
                                    &amp; Tanpa Bawa Modem
                                </p>

                                <ul className="mt-5 flex-1 space-y-3 text-sm text-slate-700">
                                    <li className="flex items-start gap-2.5">
                                        <CheckCircle2
                                            className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            Kode QR dikirim instan ke email
                                            segera setelah pembayaran
                                        </span>
                                    </li>
                                    <li className="flex items-start gap-2.5">
                                        <CheckCircle2
                                            className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            Skema beli putus kelas GO, MAX &amp;
                                            ULTRA (5–30 hari) tanpa deposit
                                        </span>
                                    </li>
                                    <li className="flex items-start gap-2.5">
                                        <CheckCircle2
                                            className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            Jaringan 4G/5G operator utama di
                                            negara tujuan
                                        </span>
                                    </li>
                                </ul>

                                <div className="mt-6 border-t border-sky-100 pt-5">
                                    {cheapestEsimIdr !== null && (
                                        <div className="mb-4">
                                            <p className="text-xs font-medium text-slate-500">
                                                Mulai dari
                                            </p>
                                            <div className="mt-0.5 flex items-baseline gap-1">
                                                <span className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                                                    {formatIdr(cheapestEsimIdr)}
                                                </span>
                                                <span className="text-sm text-slate-500">
                                                    /paket
                                                </span>
                                            </div>
                                            <p className="mt-1 text-xs font-medium text-sky-700">
                                                Beli putus per paket • Tanpa
                                                deposit
                                            </p>
                                        </div>
                                    )}

                                    <Link
                                        href={esim()}
                                        className="group/cta inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-sky-600 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.98]"
                                    >
                                        <span>Jelajahi Paket Java eSIM</span>
                                        <ArrowRight
                                            className="h-4 w-4 transition-transform duration-200 group-hover/cta:translate-x-1"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </div>
                            </article>
                        </Reveal>

                        {/* Pillar 3: JavaSIM (Physical SIM) */}
                        <Reveal delayMs={140} className="h-full">
                            <article className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all duration-300 ease-out hover:-translate-y-1 hover:border-amber-300 hover:shadow-xl hover:shadow-slate-900/5 sm:p-7">
                                <div className="flex items-center justify-between gap-3">
                                    <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 tabular-nums">
                                        03 &bull; Non-eSIM &amp; Praktis
                                    </span>
                                    <span className="text-xs font-semibold text-slate-500 tabular-nums">
                                        {javasimProducts.length} Paket
                                    </span>
                                </div>

                                <div className="mt-5 flex items-center gap-3">
                                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-800">
                                        <Cpu
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div>
                                        <h3 className="text-xl font-semibold tracking-tight text-slate-900">
                                            JavaSIM (Physical SIM)
                                        </h3>
                                        <p className="text-xs font-medium text-slate-500">
                                            Kartu SIM Fisik Internasional
                                        </p>
                                    </div>
                                </div>

                                <p className="mt-4 text-base leading-snug font-semibold text-slate-900">
                                    Pasang Langsung di Ponsel Anda, Praktis
                                    Tanpa Perangkat Tambahan
                                </p>

                                <ul className="mt-5 flex-1 space-y-3 text-sm text-slate-700">
                                    <li className="flex items-start gap-2.5">
                                        <CheckCircle2
                                            className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            Cocok untuk smartphone yang belum
                                            mendukung teknologi eSIM
                                        </span>
                                    </li>
                                    <li className="flex items-start gap-2.5">
                                        <CheckCircle2
                                            className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            Skema beli putus prabayar siap pakai
                                            tanpa deposit dan tanpa return
                                        </span>
                                    </li>
                                    <li className="flex items-start gap-2.5">
                                        <CheckCircle2
                                            className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            Pickup Bandara 24 Jam (Soetta) atau
                                            Kurir H-1 ke alamat Anda
                                        </span>
                                    </li>
                                </ul>

                                <div className="mt-6 border-t border-slate-200/80 pt-5">
                                    {cheapestJavasimIdr !== null && (
                                        <div className="mb-4">
                                            <p className="text-xs font-medium text-slate-500">
                                                Mulai dari
                                            </p>
                                            <div className="mt-0.5 flex items-baseline gap-1">
                                                <span className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                                                    {formatIdr(
                                                        cheapestJavasimIdr,
                                                    )}
                                                </span>
                                                <span className="text-sm text-slate-500">
                                                    /paket
                                                </span>
                                            </div>
                                            <p className="mt-1 text-xs font-medium text-slate-500">
                                                Beli putus per paket • Tanpa
                                                deposit
                                            </p>
                                        </div>
                                    )}

                                    <Link
                                        href={javasim()}
                                        className="group/cta inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-400 px-4 py-3 text-sm font-semibold text-[#0C1E35] transition-all duration-200 hover:bg-amber-300 focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-[0.98]"
                                    >
                                        <span>Jelajahi Paket JavaSIM</span>
                                        <ArrowRight
                                            className="h-4 w-4 transition-transform duration-200 group-hover/cta:translate-x-1"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </div>
                            </article>
                        </Reveal>
                    </div>
                </div>
            </section>

            {/* Instant 3-Product Comparison Matrix */}
            <ComparisonSection />

            {/* How It Works (3 Steps) & Ecosystem Trust Strip */}
            <section
                id="cara-kerja"
                className="scroll-mt-20 overflow-x-clip bg-white py-14 sm:py-16 lg:py-20"
            >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="max-w-2xl">
                        <p className="text-xs font-semibold tracking-wider text-sky-700 uppercase">
                            Alur Pemesanan
                        </p>
                        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                            Terhubung dalam 3 Langkah Mudah
                        </h2>
                        <p className="mt-2 text-base leading-relaxed text-slate-600">
                            Pesan langsung tanpa perlu membuat akun—pilih paket,
                            bayar aman, dan langsung siap berangkat.
                        </p>
                    </div>

                    <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
                        {HOW_IT_WORKS_STEPS.map((item, index) => {
                            const Icon = item.icon;

                            return (
                                <Reveal
                                    key={item.step}
                                    delayMs={Math.min(index * 60, 240)}
                                    className="h-full"
                                >
                                    <div className="h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-all duration-300 ease-out hover:-translate-y-1 hover:border-sky-300 hover:shadow-lg hover:shadow-sky-950/5 motion-reduce:transform-none">
                                        <div className="flex items-center justify-between">
                                            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
                                                <Icon
                                                    className="h-5 w-5"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-amber-700 tabular-nums">
                                                {item.step}
                                            </span>
                                        </div>
                                        <h3 className="mt-4 text-lg font-semibold tracking-tight text-slate-900">
                                            {item.title}
                                        </h3>
                                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                            {item.description}
                                        </p>
                                    </div>
                                </Reveal>
                            );
                        })}
                    </div>

                    {/* Ecosystem Trust Strip (Copywriting Only - Out of Scope Compliant) */}
                    <Reveal delayMs={120}>
                        <div className="relative mt-12 overflow-hidden rounded-tl-xl rounded-tr-[2.5rem] rounded-br-xl rounded-bl-[2.5rem] border border-sky-200 bg-sky-50/80 p-6 sm:p-8">
                            <span
                                aria-hidden="true"
                                className="pointer-events-none absolute top-4 bottom-8 left-0 w-1 rounded-r-full bg-amber-400"
                            />
                            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                                <div className="flex items-start gap-4">
                                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-700 text-white">
                                        <ShieldCheck
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div>
                                        <h3 className="text-base font-semibold text-slate-900">
                                            Didukung Ekosistem JavaConnect &amp;
                                            Travel Consultants 24/7
                                        </h3>
                                        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-700">
                                            Setiap perjalanan internasional Anda
                                            didampingi oleh ekosistem layanan
                                            digital JavaConnect serta tim Travel
                                            Consultants 24 jam setiap hari untuk
                                            memastikan konektivitas tetap andal
                                            dari keberangkatan hingga kembali ke
                                            tanah air.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex shrink-0 items-center gap-2 rounded-xl border border-sky-200 bg-white px-4 py-2.5 text-xs font-medium text-sky-800">
                                    <Headphones
                                        className="h-4 w-4 text-sky-700"
                                        aria-hidden="true"
                                    />
                                    <span>Dukungan Pelanggan 24/7</span>
                                </div>
                            </div>
                        </div>
                    </Reveal>
                </div>
            </section>
        </>
    );
}

export default function StorefrontIndex({ products }: StorefrontIndexProps) {
    return (
        <GuestLayout isHome>
            <Head title="Internet Luar Negeri Pocket WiFi, Java eSIM & JavaSIM" />
            <StorefrontContent products={products} />
        </GuestLayout>
    );
}

import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Globe, Signal, Zap } from 'lucide-react';
import { useMemo } from 'react';
import { ComparisonSection } from '@/components/storefront/comparison-section';
import { HeroRotatingHeadline } from '@/components/storefront/hero-rotating-headline';
import { HeroWorldMap } from '@/components/storefront/hero-world-map';
import { OrderFlowSection } from '@/components/storefront/order-flow-section';
import {
    JavaEsimPhoneMockup,
    JavaSimCardMockup,
    PocketWifiMockup,
} from '@/components/storefront/pillar-product-mockups';
import { Reveal } from '@/components/storefront/reveal';
import { WhatsNewSection } from '@/components/storefront/whats-new-section';
import GuestLayout from '@/layouts/guest-layout';
import { esim, javasim, pocketWifi } from '@/routes/storefront';
import {
    formatIdr,
    type ProductItem,
    type StorefrontIndexProps,
} from '@/types/storefront';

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

function StorefrontContent({ products, articles = [] }: StorefrontIndexProps) {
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

    const scrollToSection = (sectionId: string) => {
        const element = document.getElementById(sectionId);
        element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
                            'radial-gradient(62% 72% at 82% 24%, rgba(14, 165, 233, 0.18) 0%, rgba(14, 165, 233, 0) 68%)',
                    }}
                />

                <div className="relative mx-auto max-w-7xl px-4 pt-14 pb-24 sm:px-6 sm:pt-18 sm:pb-28 lg:px-8 lg:pt-20 lg:pb-32">
                    <div className="relative lg:grid lg:grid-cols-12 lg:items-center lg:gap-8">
                        <div className="relative z-10 lg:col-span-6">
                            <div
                                className="animate-hero-enter inline-flex flex-wrap items-center gap-3"
                                style={{ animationDelay: '0ms' }}
                            >
                                <span
                                    aria-hidden="true"
                                    className="h-px w-8 bg-[#FFE600]"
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

                            <div
                                className="animate-hero-enter mt-7 flex flex-wrap items-center gap-3"
                                style={{ animationDelay: '240ms' }}
                            >
                                <button
                                    type="button"
                                    onClick={() => scrollToSection('katalog')}
                                    className="group relative inline-flex h-12 shrink-0 items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-b from-[#FFE600] to-[#FACC15] px-6 text-sm font-semibold text-[#0C1E35] shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_10px_24px_-6px_rgba(250,204,21,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:from-[#FEF08A] hover:to-[#FFE600] focus-visible:ring-2 focus-visible:ring-[#FFE600] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1E35] focus-visible:outline-none active:translate-y-0 active:scale-[0.98]"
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

                                <button
                                    type="button"
                                    onClick={() =>
                                        scrollToSection('cara-kerja')
                                    }
                                    className="inline-flex h-12 shrink-0 items-center justify-center rounded-xl border border-white/25 bg-white/10 px-5 text-sm font-semibold text-white transition-colors duration-200 hover:border-white/40 hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-sky-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1E35] focus-visible:outline-none"
                                >
                                    Cara Kerja
                                </button>
                            </div>
                        </div>

                        {/* Frameless World Map + Flight Arcs from Jakarta (CGK) */}
                        <HeroWorldMap className="relative mt-8 lg:col-span-6 lg:mt-0 lg:-mr-4" />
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
            <div className="flow-root overflow-x-clip bg-white pb-8 sm:pb-10">
                <div className="relative z-20 mx-auto -mt-12 max-w-5xl px-4 sm:-mt-16 sm:px-6 lg:px-8">
                    <div
                        className="animate-hero-enter grid grid-cols-1 divide-y divide-slate-200 rounded-2xl border border-t-4 border-slate-200 border-t-[#009FE3] bg-white shadow-xl shadow-slate-900/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0"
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

            {/* Section #katalog — 3 Solusi Konektivitas JavaMifi */}
            <section
                id="katalog"
                className="scroll-mt-20 overflow-x-clip border-y border-slate-200/80 bg-slate-50/90 py-12 sm:py-14 lg:py-16"
            >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Section Header: 3 Solusi Konektivitas JavaMifi */}
                    <Reveal variant="up">
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                            <div className="max-w-2xl">
                                <div className="inline-flex items-center gap-3">
                                    <span
                                        aria-hidden="true"
                                        className="h-px w-8 bg-amber-400"
                                    />
                                    <p className="text-xs font-semibold tracking-wider text-amber-700 uppercase">
                                        3 Pilar Produk Utama
                                    </p>
                                </div>
                                <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                    3 Solusi Konektivitas JavaMifi
                                </h2>
                                <p className="mt-1 text-sm text-slate-600">
                                    Pilih perangkat atau SIM perjalanan sesuai
                                    jumlah pelancong, jenis ponsel, dan gaya
                                    perjalanan Anda.
                                </p>
                            </div>

                            <p className="inline-flex self-start rounded-full border border-slate-200/90 bg-white px-3 py-1 text-xs font-medium text-slate-600 tabular-nums shadow-2xs sm:self-auto">
                                {pocketWifiProducts.length} Pocket WiFi &bull;{' '}
                                {esimProducts.length} Java eSIM &bull;{' '}
                                {javasimProducts.length} JavaSIM aktif
                            </p>
                        </div>
                    </Reveal>

                    {/* 3 Showcase Pillar Cards (Signature Blue – Yellow – Blue) */}
                    <div className="mt-14 grid grid-cols-1 gap-x-6 gap-y-14 lg:grid-cols-3">
                        {/* Pillar 1: JavaMifi Pocket WiFi (Signature Blue) */}
                        <Reveal variant="up" delayMs={0} className="h-full">
                            <article className="group relative flex h-full flex-col rounded-3xl bg-[#009FE3] text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                                {/* Concentric Signal Waves Layer */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl"
                                >
                                    <svg
                                        viewBox="0 0 260 220"
                                        fill="none"
                                        className="absolute right-0 bottom-0 h-56 w-64"
                                    >
                                        <circle
                                            cx="260"
                                            cy="220"
                                            r="210"
                                            fill="rgba(255,255,255,0.12)"
                                        />
                                        <circle
                                            cx="260"
                                            cy="220"
                                            r="148"
                                            fill="rgba(255,255,255,0.12)"
                                        />
                                        <circle
                                            cx="260"
                                            cy="220"
                                            r="88"
                                            fill="rgba(255,255,255,0.12)"
                                        />
                                    </svg>
                                </div>

                                {/* Pop-Out Vector Mockup Layer */}
                                <div className="pointer-events-none absolute -top-9 right-3 z-20 transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:scale-[1.03] sm:-top-10 sm:right-4">
                                    <PocketWifiMockup />
                                </div>

                                {/* Card Content Layer */}
                                <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-7">
                                    <div>
                                        <div className="pr-28 sm:pr-32">
                                            <span className="inline-flex items-center rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#0369A1] shadow-2xs">
                                                Paling Diminati
                                            </span>
                                            <h3 className="mt-4 font-display text-2xl leading-tight font-bold tracking-tight text-white">
                                                JavaMifi Pocket WiFi
                                            </h3>
                                        </div>

                                        <p className="mt-3 text-sm leading-relaxed text-sky-50/95">
                                            Internet unlimited hingga 16
                                            perangkat dalam satu modem. Ideal
                                            untuk keluarga &amp; rombongan.
                                        </p>
                                    </div>

                                    <div className="mt-7 space-y-4">
                                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-sky-50/95 tabular-nums">
                                            <span>
                                                {cheapestPocketWifiIdr !== null
                                                    ? `Mulai ${formatIdr(cheapestPocketWifiIdr)}/hari • Deposit Rp 500.000`
                                                    : 'Sewa harian • Deposit Rp 500.000'}
                                            </span>
                                            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                                                {pocketWifiProducts.length}{' '}
                                                paket
                                            </span>
                                        </div>

                                        <Link
                                            href={pocketWifi()}
                                            className="group/cta inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#0C1E35] shadow-xs transition-all duration-200 hover:bg-sky-50 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#009FE3] focus-visible:outline-none active:scale-[0.98]"
                                        >
                                            <span>Jelajahi Pocket WiFi</span>
                                            <ArrowRight
                                                className="h-4 w-4 transition-transform duration-200 group-hover/cta:translate-x-1"
                                                aria-hidden="true"
                                            />
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        </Reveal>

                        {/* Pillar 2: Java eSIM (Signature Yellow — Centerpiece) */}
                        <Reveal variant="up" delayMs={90} className="h-full">
                            <article className="group relative flex h-full flex-col rounded-3xl bg-[#FFE600] text-[#0C1E35] shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                                {/* Concentric Signal Waves Layer */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl"
                                >
                                    <svg
                                        viewBox="0 0 260 220"
                                        fill="none"
                                        className="absolute right-0 bottom-0 h-56 w-64"
                                    >
                                        <circle
                                            cx="260"
                                            cy="220"
                                            r="210"
                                            fill="rgba(245,158,11,0.16)"
                                        />
                                        <circle
                                            cx="260"
                                            cy="220"
                                            r="148"
                                            fill="rgba(245,158,11,0.16)"
                                        />
                                        <circle
                                            cx="260"
                                            cy="220"
                                            r="88"
                                            fill="rgba(245,158,11,0.16)"
                                        />
                                    </svg>
                                </div>

                                {/* Pop-Out Vector Mockup Layer */}
                                <div className="pointer-events-none absolute -top-9 right-3 z-20 transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:scale-[1.03] sm:-top-10 sm:right-4">
                                    <JavaEsimPhoneMockup />
                                </div>

                                {/* Card Content Layer */}
                                <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-7">
                                    <div>
                                        <div className="pr-28 sm:pr-32">
                                            <span className="inline-flex items-center rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#0C1E35] tabular-nums shadow-2xs">
                                                QR Instan &lt; 1 Menit
                                            </span>
                                            <h3 className="mt-4 font-display text-2xl leading-tight font-bold tracking-tight text-[#0C1E35]">
                                                Java eSIM
                                            </h3>
                                        </div>

                                        <p className="mt-3 text-sm leading-relaxed text-[#0C1E35]/85">
                                            Scan QR langsung aktif saat
                                            mendarat. Tanpa bawa modem, tanpa
                                            ganti kartu, tanpa deposit.
                                        </p>
                                    </div>

                                    <div className="mt-7 space-y-4">
                                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#0C1E35]/80 tabular-nums">
                                            <span>
                                                {cheapestEsimIdr !== null
                                                    ? `Mulai ${formatIdr(cheapestEsimIdr)}/paket • Tanpa Deposit`
                                                    : 'Beli putus per paket • Tanpa Deposit'}
                                            </span>
                                            <span className="rounded-full bg-[#0C1E35]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#0C1E35]">
                                                {esimProducts.length} paket
                                            </span>
                                        </div>

                                        <Link
                                            href={esim()}
                                            className="group/cta inline-flex w-fit items-center gap-2 rounded-full bg-[#009FE3] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-all duration-200 hover:bg-sky-600 focus-visible:ring-2 focus-visible:ring-[#0C1E35] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFE600] focus-visible:outline-none active:scale-[0.98]"
                                        >
                                            <span>Jelajahi Java eSIM</span>
                                            <ArrowRight
                                                className="h-4 w-4 transition-transform duration-200 group-hover/cta:translate-x-1"
                                                aria-hidden="true"
                                            />
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        </Reveal>

                        {/* Pillar 3: JavaSIM (Signature Blue + Yellow Signal Arcs) */}
                        <Reveal variant="up" delayMs={180} className="h-full">
                            <article className="group relative flex h-full flex-col rounded-3xl bg-[#009FE3] text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                                {/* Yellow Signal Line Arcs Layer */}
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl"
                                >
                                    <svg
                                        viewBox="0 0 260 220"
                                        fill="none"
                                        className="absolute right-0 bottom-0 h-56 w-64"
                                    >
                                        <circle
                                            cx="260"
                                            cy="220"
                                            r="172"
                                            stroke="#FFE600"
                                            strokeWidth="3.5"
                                            fill="none"
                                            opacity="0.85"
                                        />
                                        <circle
                                            cx="260"
                                            cy="220"
                                            r="116"
                                            stroke="#FFE600"
                                            strokeWidth="3.5"
                                            fill="none"
                                            opacity="0.85"
                                        />
                                    </svg>
                                </div>

                                {/* Pop-Out Vector Mockup Layer */}
                                <div className="pointer-events-none absolute -top-9 right-3 z-20 transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:scale-[1.03] sm:-top-10 sm:right-4">
                                    <JavaSimCardMockup />
                                </div>

                                {/* Card Content Layer */}
                                <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-7">
                                    <div>
                                        <div className="pr-28 sm:pr-32">
                                            <span className="inline-flex items-center rounded-full bg-[#FFE600] px-3 py-1 text-xs font-semibold text-[#0C1E35] shadow-2xs">
                                                Semua HP Unlocked
                                            </span>
                                            <h3 className="mt-4 font-display text-2xl leading-tight font-bold tracking-tight text-white">
                                                JavaSIM
                                            </h3>
                                        </div>

                                        <p className="mt-3 text-sm leading-relaxed text-sky-50/95">
                                            Kartu SIM fisik prabayar siap pakai,
                                            dikirim ke rumah H-1 atau ambil di
                                            Booth Bandara.
                                        </p>
                                    </div>

                                    <div className="mt-7 space-y-4">
                                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-sky-50/95 tabular-nums">
                                            <span>
                                                {cheapestJavasimIdr !== null
                                                    ? `Mulai ${formatIdr(cheapestJavasimIdr)}/paket • Tanpa Deposit`
                                                    : 'Kartu SIM prabayar • Tanpa Deposit'}
                                            </span>
                                            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                                                {javasimProducts.length} paket
                                            </span>
                                        </div>

                                        <Link
                                            href={javasim()}
                                            className="group/cta inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#0C1E35] shadow-xs transition-all duration-200 hover:bg-sky-50 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#009FE3] focus-visible:outline-none active:scale-[0.98]"
                                        >
                                            <span>Jelajahi JavaSIM</span>
                                            <ArrowRight
                                                className="h-4 w-4 transition-transform duration-200 group-hover/cta:translate-x-1"
                                                aria-hidden="true"
                                            />
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        </Reveal>
                    </div>
                </div>
            </section>

            {/* Instant 3-Product Comparison Matrix */}
            <ComparisonSection />

            {/* Connected Staggered Order Flow & Ecosystem Trust Bar */}
            <OrderFlowSection />

            {/* What's New Editorial Infinite-Loop Slider */}
            <WhatsNewSection articles={articles ?? []} />
        </>
    );
}

export default function StorefrontIndex({
    products,
    articles = [],
}: StorefrontIndexProps) {
    return (
        <GuestLayout isHome>
            <Head title="Internet Luar Negeri Pocket WiFi, Java eSIM & JavaSIM" />
            <StorefrontContent products={products} articles={articles} />
        </GuestLayout>
    );
}

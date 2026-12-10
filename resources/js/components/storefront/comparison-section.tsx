import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    BatteryCharging,
    Cpu,
    QrCode,
    ShieldCheck,
    Signal,
    Smartphone,
    Users,
    type LucideIcon,
} from 'lucide-react';
import { Reveal } from '@/components/storefront/reveal';
import { cn } from '@/lib/utils';
import { esim, javasim, pocketWifi } from '@/routes/storefront';
import type { RouteDefinition } from '@/wayfinder';

interface ShowcasePoint {
    label: string;
    icon: LucideIcon;
}

interface EditorialProductRow {
    id: 'pocket_wifi' | 'esim' | 'javasim';
    stepNumber: string;
    productName: string;
    eyebrowAccentClass: string;
    eyebrowLineClass: string;
    title: string;
    description: string;
    points: readonly ShowcasePoint[];
    pointIconClass: string;
    ctaLabel: string;
    ctaClass: string;
    href: RouteDefinition<'get'>;
    imageSrc: string;
    imageAlt: string;
    imagePositionClass: string;
    reversed?: boolean;
}

const EDITORIAL_ROWS: readonly EditorialProductRow[] = [
    {
        id: 'pocket_wifi',
        stepNumber: '01',
        productName: 'Pocket WiFi',
        eyebrowAccentClass: 'text-[#0284C7]',
        eyebrowLineClass: 'bg-[#009FE3]',
        title: 'Satu Koneksi untuk Seluruh Rombongan',
        description:
            'Modem Cloud SIM portabel untuk berbagi koneksi cepat bersama keluarga maupun tim kerja di lebih dari 200 destinasi.',
        points: [
            { label: 'Hingga 16 perangkat bersamaan', icon: Users },
            { label: 'Baterai tahan 15–20 jam', icon: BatteryCharging },
            { label: 'Deposit Rp 500.000 refundable', icon: ShieldCheck },
        ],
        pointIconClass: 'bg-sky-50 text-[#0284C7]',
        ctaLabel: 'Jelajahi Pocket WiFi',
        ctaClass:
            'text-[#0284C7] hover:text-[#0369A1] focus-visible:ring-[#0284C7]',
        href: pocketWifi(),
        imageSrc: '/assets/image/frontstore-2.webp',
        imageAlt:
            'Keluarga berwisata di Jepang sambil membawa modem JavaMifi Pocket WiFi',
        imagePositionClass: 'object-center',
    },
    {
        id: 'esim',
        stepNumber: '02',
        productName: 'Java eSIM',
        eyebrowAccentClass: 'text-amber-600',
        eyebrowLineClass: 'bg-amber-400',
        title: 'Bayar, Scan QR, Langsung Online',
        description:
            'Kartu SIM digital tanpa pengiriman fisik—aktifkan profil langsung dari ponsel sebelum atau saat mendarat.',
        points: [
            { label: 'QR terkirim instan < 1 menit', icon: QrCode },
            { label: 'Beli putus tanpa deposit & return', icon: ShieldCheck },
            { label: 'Jaringan 4G/5G operator lokal', icon: Signal },
        ],
        pointIconClass: 'bg-amber-50 text-amber-700',
        ctaLabel: 'Jelajahi Java eSIM',
        ctaClass:
            'text-[#0369A1] hover:text-[#0284C7] focus-visible:ring-[#0284C7]',
        href: esim(),
        imageSrc: '/assets/image/frontstore-1.webp',
        imageAlt:
            'Pelancong di Jepang menampilkan kode QR aktivasi Java eSIM di smartphone',
        imagePositionClass: 'object-[50%_62%]',
        reversed: true,
    },
    {
        id: 'javasim',
        stepNumber: '03',
        productName: 'JavaSIM',
        eyebrowAccentClass: 'text-[#0C1E35]',
        eyebrowLineClass: 'bg-[#0C1E35]/40',
        title: 'SIM Fisik Praktis untuk Semua Ponsel',
        description:
            'Kartu SIM fisik prabayar bagi ponsel non-eSIM—pasang langsung saat tiba tanpa perlu membawa perangkat modem.',
        points: [
            { label: 'Kompatibel semua HP unlocked', icon: Smartphone },
            { label: 'Plug & play tanpa bawa modem', icon: Cpu },
            { label: 'Beli putus tanpa deposit', icon: ShieldCheck },
        ],
        pointIconClass: 'bg-slate-100 text-[#0C1E35]',
        ctaLabel: 'Jelajahi JavaSIM',
        ctaClass:
            'text-[#0F172A] hover:text-[#0284C7] focus-visible:ring-[#0C1E35]',
        href: javasim(),
        imageSrc: '/assets/image/storefront-3.webp',
        imageAlt:
            'Suasana persimpangan Shibuya Tokyo dengan konektivitas perjalanan internasional JavaSIM',
        imagePositionClass: 'object-center',
    },
];

export function ComparisonSection() {
    return (
        <section
            id="perbandingan"
            className="scroll-mt-20 overflow-x-clip bg-white py-16 sm:py-24"
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <Reveal variant="up">
                    <div className="max-w-2xl">
                        <div className="inline-flex items-center gap-3">
                            <span
                                aria-hidden="true"
                                className="h-px w-8 bg-[#009FE3]"
                            />
                            <p className="text-xs font-semibold tracking-wider text-[#0369A1] uppercase">
                                SOLUSI ANDA
                            </p>
                        </div>
                        <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                            Dirancang untuk Setiap Gaya Perjalanan
                        </h2>
                        <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
                            Pilih solusi konektivitas global yang paling sesuai
                            dengan rombongan, perangkat, dan ritme perjalanan
                            Anda.
                        </p>
                    </div>
                </Reveal>

                <div className="mt-14 space-y-16 sm:mt-16 sm:space-y-24">
                    {EDITORIAL_ROWS.map((row) => (
                        <article
                            key={row.id}
                            className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-14"
                        >
                            <Reveal
                                variant={row.reversed ? 'right' : 'left'}
                                delayMs={row.reversed ? 100 : 0}
                                className={cn(
                                    'lg:col-span-5',
                                    row.reversed && 'lg:order-2',
                                )}
                            >
                                <div className="inline-flex items-center gap-3">
                                    <span
                                        className={cn(
                                            'font-mono text-xs font-semibold tracking-wider tabular-nums',
                                            row.eyebrowAccentClass,
                                        )}
                                    >
                                        {row.stepNumber}
                                    </span>
                                    <span
                                        aria-hidden="true"
                                        className={cn(
                                            'h-px w-6',
                                            row.eyebrowLineClass,
                                        )}
                                    />
                                    <span className="text-xs font-semibold tracking-[0.14em] text-[#0C1E35] uppercase">
                                        {row.productName}
                                    </span>
                                </div>

                                <h3 className="mt-3 font-display text-2xl leading-tight font-bold tracking-tight text-[#0F172A] sm:text-[28px]">
                                    {row.title}
                                </h3>

                                <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                                    {row.description}
                                </p>

                                <ul className="mt-6 flex flex-col gap-3">
                                    {row.points.map((point) => {
                                        const PointIcon = point.icon;

                                        return (
                                            <li
                                                key={point.label}
                                                className="flex items-center gap-3 text-sm font-medium text-[#0F172A] tabular-nums"
                                            >
                                                <span
                                                    className={cn(
                                                        'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
                                                        row.pointIconClass,
                                                    )}
                                                >
                                                    <PointIcon
                                                        className="h-4 w-4"
                                                        aria-hidden="true"
                                                    />
                                                </span>
                                                <span>{point.label}</span>
                                            </li>
                                        );
                                    })}
                                </ul>

                                <Link
                                    href={row.href}
                                    className={cn(
                                        'group mt-6 inline-flex items-center gap-2 rounded-lg text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
                                        row.ctaClass,
                                    )}
                                >
                                    <span>{row.ctaLabel}</span>
                                    <ArrowRight
                                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                                        aria-hidden="true"
                                    />
                                </Link>
                            </Reveal>

                            <Reveal
                                variant={row.reversed ? 'left' : 'right'}
                                delayMs={row.reversed ? 0 : 100}
                                className={cn(
                                    'lg:col-span-7',
                                    row.reversed && 'lg:order-1',
                                )}
                            >
                                <figure className="group relative aspect-[3/2] w-full overflow-hidden rounded-3xl bg-slate-100 shadow-[0_24px_48px_-18px_rgba(12,30,53,0.2)] ring-1 ring-slate-900/10">
                                    <img
                                        src={row.imageSrc}
                                        alt={row.imageAlt}
                                        loading="lazy"
                                        decoding="async"
                                        className={cn(
                                            'h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transform-none',
                                            row.imagePositionClass,
                                        )}
                                    />
                                    <div
                                        aria-hidden="true"
                                        className="pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-tr from-[#0C1E35]/12 via-transparent to-white/10 ring-1 ring-white/25 ring-inset"
                                    />
                                </figure>
                            </Reveal>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}

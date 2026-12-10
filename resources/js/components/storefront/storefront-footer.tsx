import { Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    Building2,
    Clock,
    Globe,
    MapPin,
    ShieldCheck,
} from 'lucide-react';
import type { MouseEvent, ReactNode } from 'react';
import { Reveal } from '@/components/storefront/reveal';
import { home } from '@/routes';
import { esim, javasim, pocketWifi, track } from '@/routes/storefront';

interface StorefrontFooterProps {
    isHome?: boolean;
}

interface SocialItem {
    name: string;
    href: string;
    label: string;
    icon: ReactNode;
}

const SOCIAL_LINKS: readonly SocialItem[] = [
    {
        name: 'Instagram',
        href: 'https://www.instagram.com/javamifi/',
        label: 'Instagram resmi JavaMifi',
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
            >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
            </svg>
        ),
    },
    {
        name: 'TikTok',
        href: 'https://www.tiktok.com/@javamifi',
        label: 'TikTok resmi JavaMifi',
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-4 w-4"
                aria-hidden="true"
            >
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
            </svg>
        ),
    },
    {
        name: 'YouTube',
        href: 'https://www.youtube.com/@javamifi',
        label: 'YouTube resmi JavaMifi',
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-4 w-4"
                aria-hidden="true"
            >
                <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.55A3.02 3.02 0 0 0 .5 6.19 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.81 3.02 3.02 0 0 0 2.12 2.14c1.88.55 9.38.55 9.38.55s7.5 0 9.38-.55a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.81zM9.55 15.57V8.43L15.82 12l-6.27 3.57z" />
            </svg>
        ),
    },
    {
        name: 'Facebook',
        href: 'https://www.facebook.com/javamifi/',
        label: 'Facebook resmi JavaMifi',
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-4 w-4"
                aria-hidden="true"
            >
                <path d="M13.5 21v-7.5h2.52l.38-2.93H13.5V8.7c0-.85.24-1.43 1.46-1.43h1.56V4.64A21.4 21.4 0 0 0 14.25 4.5c-2.25 0-3.79 1.37-3.79 3.89v2.18H7.9v2.93h2.56V21h3.04z" />
            </svg>
        ),
    },
    {
        name: 'LinkedIn',
        href: 'https://www.linkedin.com/company/javamifi/',
        label: 'LinkedIn resmi JavaMifi',
        icon: (
            <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-4 w-4"
                aria-hidden="true"
            >
                <path d="M6.94 8.5H3.56V19.5h3.38V8.5zM5.25 3.5a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92zM20.44 13.02c0-3.04-1.62-4.46-3.78-4.46-1.74 0-2.52.96-2.96 1.63V8.5h-3.38c.04.93 0 11 0 11h3.38v-6.14c0-.33.02-.66.12-.9.26-.65.86-1.33 1.87-1.33 1.32 0 1.85 1 1.85 2.47V19.5h3.38l-.48-6.48z" />
            </svg>
        ),
    },
];

export function StorefrontFooter({ isHome = false }: StorefrontFooterProps) {
    const handleSectionClick = (
        event: MouseEvent<HTMLAnchorElement>,
        sectionId: string,
    ) => {
        if (!isHome) {
            return;
        }

        const element = document.getElementById(sectionId);

        if (element) {
            event.preventDefault();
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
            window.history.replaceState(null, '', `#${sectionId}`);
        }
    };

    const renderSectionLink = (sectionId: string, label: string) => {
        const className =
            'inline-flex items-center text-sm text-slate-300 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-[#FFE600] focus-visible:outline-none';

        if (isHome) {
            return (
                <a
                    href={`#${sectionId}`}
                    onClick={(event) => handleSectionClick(event, sectionId)}
                    className={className}
                >
                    {label}
                </a>
            );
        }

        return (
            <Link href={`${home.url()}#${sectionId}`} className={className}>
                {label}
            </Link>
        );
    };

    return (
        <div
            className={
                isHome
                    ? 'overflow-x-clip bg-[#F8FAFC]'
                    : 'overflow-x-clip bg-slate-50'
            }
        >
            <footer className="relative overflow-hidden rounded-t-[2rem] bg-[#0C1E35] text-slate-300 sm:rounded-t-[3rem]">
                {/* Crisp Top Brand Accent Line */}
                <div
                    aria-hidden="true"
                    className="h-[3px] w-full bg-gradient-to-r from-[#009FE3] via-[#009FE3] to-[#FFE600]"
                />

                <Reveal variant="up" delayMs={40}>
                    <div className="mx-auto max-w-7xl px-4 pt-14 pb-10 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
                            {/* Column 1: Brand Identity & Social Media */}
                            <div className="space-y-5 lg:col-span-4">
                                <Link
                                    href={home()}
                                    className="inline-flex items-center rounded-xl focus-visible:ring-2 focus-visible:ring-[#FFE600] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1E35] focus-visible:outline-none"
                                >
                                    <img
                                        src="/assets/image/javamifi-logo.png"
                                        alt="JavaMifi"
                                        className="h-9 w-auto object-contain"
                                    />
                                </Link>

                                <p className="max-w-sm text-sm leading-relaxed text-slate-300">
                                    Solusi konektivitas internet perjalanan
                                    internasional di lebih dari{' '}
                                    <span className="font-semibold text-white tabular-nums">
                                        200+ negara
                                    </span>
                                    . Pilihan Pocket WiFi 4G &amp; Ultra 5G,
                                    Java eSIM QR instan, serta JavaSIM prabayar.
                                </p>

                                {/* Social Media Links */}
                                <div className="space-y-2.5 pt-1">
                                    <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                                        Ikuti JavaMifi
                                    </p>
                                    <div className="flex flex-wrap items-center gap-2">
                                        {SOCIAL_LINKS.map((social) => (
                                            <a
                                                key={social.name}
                                                href={social.href}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                aria-label={social.label}
                                                title={social.name}
                                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition-all duration-150 hover:border-[#FFE600] hover:bg-[#FFE600] hover:text-[#0C1E35] focus-visible:ring-2 focus-visible:ring-[#FFE600] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1E35] focus-visible:outline-none"
                                            >
                                                {social.icon}
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Column 2: Product Lines */}
                            <div className="space-y-3.5 lg:col-span-2">
                                <h3 className="text-xs font-semibold tracking-wider text-sky-300 uppercase">
                                    Produk
                                </h3>
                                <ul className="space-y-2.5 text-sm">
                                    <li>
                                        <Link
                                            href={pocketWifi()}
                                            className="text-slate-300 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-[#FFE600] focus-visible:outline-none"
                                        >
                                            Pocket WiFi
                                        </Link>
                                    </li>
                                    <li>
                                        <Link
                                            href={esim()}
                                            className="text-slate-300 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-[#FFE600] focus-visible:outline-none"
                                        >
                                            Java eSIM
                                        </Link>
                                    </li>
                                    <li>
                                        <Link
                                            href={javasim()}
                                            className="text-slate-300 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-[#FFE600] focus-visible:outline-none"
                                        >
                                            JavaSIM
                                        </Link>
                                    </li>
                                    <li>
                                        {renderSectionLink(
                                            'perbandingan',
                                            'Bandingkan 3 Solusi',
                                        )}
                                    </li>
                                </ul>
                            </div>

                            {/* Column 3: Navigation & Exploration */}
                            <div className="space-y-3.5 lg:col-span-3">
                                <h3 className="text-xs font-semibold tracking-wider text-sky-300 uppercase">
                                    Eksplorasi
                                </h3>
                                <ul className="space-y-2.5 text-sm">
                                    <li>
                                        <Link
                                            href={home()}
                                            className="text-slate-300 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-[#FFE600] focus-visible:outline-none"
                                        >
                                            Home
                                        </Link>
                                    </li>
                                    <li>
                                        {renderSectionLink(
                                            'whats-new',
                                            "What's New",
                                        )}
                                    </li>
                                    <li>
                                        {renderSectionLink(
                                            'cara-kerja',
                                            'Alur Pemesanan',
                                        )}
                                    </li>
                                    <li>
                                        <Link
                                            href={track()}
                                            className="inline-flex items-center gap-1 font-medium text-[#FFE600] transition-colors hover:text-[#FEF08A] focus-visible:ring-2 focus-visible:ring-[#FFE600] focus-visible:outline-none"
                                        >
                                            <span>Lacak Pesanan</span>
                                            <ArrowUpRight
                                                className="h-3.5 w-3.5"
                                                aria-hidden="true"
                                            />
                                        </Link>
                                    </li>
                                </ul>
                            </div>

                            {/* Column 4: Operations & Support */}
                            <div className="space-y-3.5 lg:col-span-3">
                                <h3 className="text-xs font-semibold tracking-wider text-sky-300 uppercase">
                                    Operasional &amp; Layanan
                                </h3>
                                <ul className="space-y-3 text-sm text-slate-300">
                                    <li className="flex items-start gap-2.5">
                                        <Building2
                                            className="mt-0.5 h-4 w-4 shrink-0 text-[#009FE3]"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            Booth 24 Jam di Terminal 2 &amp; 3
                                            Bandara Soekarno-Hatta
                                        </span>
                                    </li>
                                    <li className="flex items-start gap-2.5">
                                        <Clock
                                            className="mt-0.5 h-4 w-4 shrink-0 text-[#FFE600]"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            Travel Consultants siaga 24/7 &amp;
                                            aktivasi QR eSIM instan
                                        </span>
                                    </li>
                                    <li className="flex items-start gap-2.5">
                                        <MapPin
                                            className="mt-0.5 h-4 w-4 shrink-0 text-[#009FE3]"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            Jakarta Selatan, Indonesia — Kurir
                                            H-1 &amp; Airport Pickup
                                        </span>
                                    </li>
                                </ul>
                            </div>
                        </div>

                        {/* Bottom Legal & Trust Strip */}
                        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
                            <p>
                                &copy; {new Date().getFullYear()} JavaMifi
                                Connect. Global Travel Connectivity Portal.
                            </p>

                            <div className="flex flex-wrap items-center gap-4 text-slate-300">
                                <span className="inline-flex items-center gap-1.5 tabular-nums">
                                    <Globe
                                        className="h-3.5 w-3.5 text-sky-400"
                                        aria-hidden="true"
                                    />
                                    <span>200+ Negara</span>
                                </span>
                                <span
                                    aria-hidden="true"
                                    className="h-3 w-px bg-white/15"
                                />
                                <span className="inline-flex items-center gap-1.5">
                                    <ShieldCheck
                                        className="h-3.5 w-3.5 text-emerald-400"
                                        aria-hidden="true"
                                    />
                                    <span>Pembayaran DOKU Terenkripsi</span>
                                </span>
                            </div>
                        </div>
                    </div>
                </Reveal>
            </footer>
        </div>
    );
}

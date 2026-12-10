import { Link, usePage } from '@inertiajs/react';
import { Menu, PackageSearch, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { home } from '@/routes';
import { esim, javasim, pocketWifi, track } from '@/routes/storefront';

interface StorefrontNavbarProps {
    isHome?: boolean;
}

export function StorefrontNavbar({ isHome = false }: StorefrontNavbarProps) {
    const { url } = usePage();
    const currentPath = url.split('?')[0];
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }

        const handleScroll = () => {
            setIsScrolled(window.scrollY > 16);
        };

        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });

        return () => {
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

    const anchorHref = (hash: string): string =>
        isHome ? hash : `${home.url()}${hash}`;

    const navLinks = [
        {
            label: 'Beranda',
            route: home(),
            isActive: currentPath === '/',
        },
        {
            label: 'Pocket WiFi',
            route: pocketWifi(),
            isActive: currentPath === pocketWifi.url(),
        },
        {
            label: 'Java eSIM',
            route: esim(),
            isActive: currentPath === esim.url(),
        },
        {
            label: 'JavaSIM',
            route: javasim(),
            isActive: currentPath === javasim.url(),
        },
    ];

    const compareHref = anchorHref('#perbandingan');
    const isTrackActive = currentPath === track.url();

    return (
        <header
            className={cn(
                'sticky top-0 z-40 border-b transition-all duration-300',
                isScrolled
                    ? 'border-sky-400/20 bg-[#0C1E35]/95 shadow-xl shadow-slate-950/25'
                    : 'border-white/10 bg-[#0C1E35]',
            )}
        >
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                <Link
                    href={home()}
                    className="inline-flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1E35] focus-visible:outline-none"
                >
                    <img
                        src="/assets/image/javamifi-logo.png"
                        alt="JavaMifi"
                        className="h-8 w-auto object-contain sm:h-9"
                    />
                    <span className="hidden rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-sky-200 uppercase xl:inline-flex">
                        Connect
                    </span>
                </Link>

                <nav
                    className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1 lg:inline-flex"
                    aria-label="Navigasi utama"
                >
                    {navLinks.map((item) => (
                        <Link
                            key={item.route.url}
                            href={item.route}
                            aria-current={item.isActive ? 'page' : undefined}
                            className={cn(
                                'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs transition-colors focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:outline-none',
                                item.isActive
                                    ? 'bg-sky-600 font-semibold text-white shadow-xs'
                                    : 'font-medium text-slate-300 hover:bg-white/10 hover:text-white',
                            )}
                        >
                            {item.isActive && (
                                <span
                                    aria-hidden="true"
                                    className="h-1.5 w-1.5 rounded-full bg-amber-400"
                                />
                            )}
                            <span>{item.label}</span>
                        </Link>
                    ))}

                    <a
                        href={compareHref}
                        className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:outline-none"
                    >
                        Bandingkan
                    </a>
                </nav>

                <div className="flex items-center gap-2.5 sm:gap-3">
                    <Link
                        href={track()}
                        aria-current={isTrackActive ? 'page' : undefined}
                        className={cn(
                            'hidden items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1E35] focus-visible:outline-none md:inline-flex',
                            isTrackActive
                                ? 'border-amber-300 bg-amber-400 text-[#0C1E35]'
                                : 'border-amber-400/45 bg-amber-400/10 text-amber-300 hover:border-amber-300 hover:bg-amber-400 hover:text-[#0C1E35]',
                        )}
                    >
                        <PackageSearch className="h-4 w-4" aria-hidden="true" />
                        <span>Lacak Pesanan</span>
                    </Link>

                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen((prev) => !prev)}
                        aria-expanded={mobileMenuOpen}
                        aria-label={
                            mobileMenuOpen
                                ? 'Tutup menu navigasi'
                                : 'Buka menu navigasi'
                        }
                        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition-colors hover:border-sky-400/50 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1E35] focus-visible:outline-none lg:hidden"
                    >
                        {mobileMenuOpen ? (
                            <X className="h-5 w-5" aria-hidden="true" />
                        ) : (
                            <Menu className="h-5 w-5" aria-hidden="true" />
                        )}
                    </button>
                </div>
            </div>

            {mobileMenuOpen && (
                <div className="border-t border-white/10 bg-[#091729] px-4 py-4 lg:hidden">
                    <nav
                        className="flex flex-col gap-1.5"
                        aria-label="Navigasi mobile"
                    >
                        {navLinks.map((item) => (
                            <Link
                                key={item.route.url}
                                href={item.route}
                                aria-current={
                                    item.isActive ? 'page' : undefined
                                }
                                onClick={() => setMobileMenuOpen(false)}
                                className={cn(
                                    'flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:outline-none',
                                    item.isActive
                                        ? 'border-sky-400/30 bg-sky-600/30 font-semibold text-white'
                                        : 'border-transparent font-medium text-slate-200 hover:bg-white/5 hover:text-white',
                                )}
                            >
                                <span>{item.label}</span>
                                {item.isActive && (
                                    <span
                                        aria-hidden="true"
                                        className="h-2 w-2 rounded-full bg-amber-400"
                                    />
                                )}
                            </Link>
                        ))}

                        <a
                            href={compareHref}
                            onClick={() => setMobileMenuOpen(false)}
                            className="rounded-xl border border-transparent px-3.5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:bg-white/5 hover:text-white focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:outline-none"
                        >
                            Bandingkan
                        </a>

                        <div className="my-2 border-t border-white/10" />

                        <Link
                            href={track()}
                            aria-current={isTrackActive ? 'page' : undefined}
                            onClick={() => setMobileMenuOpen(false)}
                            className={cn(
                                'inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:outline-none',
                                isTrackActive
                                    ? 'border-amber-300 bg-amber-400 text-[#0C1E35]'
                                    : 'border-amber-400/45 bg-amber-400/10 text-amber-300 hover:border-amber-300 hover:bg-amber-400 hover:text-[#0C1E35]',
                            )}
                        >
                            <PackageSearch
                                className="h-4 w-4"
                                aria-hidden="true"
                            />
                            <span>Lacak Pesanan</span>
                        </Link>
                    </nav>
                </div>
            )}
        </header>
    );
}

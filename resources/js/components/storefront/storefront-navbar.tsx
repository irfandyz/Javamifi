import { Link, usePage } from '@inertiajs/react';
import { ArrowUpRight, Menu, PackageSearch, X } from 'lucide-react';
import { useEffect, useState, type MouseEvent } from 'react';
import { cn } from '@/lib/utils';
import { home } from '@/routes';
import { esim, javasim, pocketWifi, track } from '@/routes/storefront';

interface StorefrontNavbarProps {
    isHome?: boolean;
}

type HomeSectionId = 'home' | 'katalog' | 'whats-new';

export function StorefrontNavbar({ isHome = false }: StorefrontNavbarProps) {
    const { url } = usePage();
    const currentPath = url.split('?')[0];
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [scrollProgress, setScrollProgress] = useState(0);
    const [activeHomeSection, setActiveHomeSection] =
        useState<HomeSectionId>('home');

    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }

        const handleScroll = () => {
            const scrollY = window.scrollY;
            setIsScrolled(scrollY > 16);

            const scrollableHeight =
                document.documentElement.scrollHeight - window.innerHeight;

            if (scrollableHeight <= 0) {
                setScrollProgress(0);
            } else {
                setScrollProgress(
                    Math.min(1, Math.max(0, scrollY / scrollableHeight)),
                );
            }

            if (!isHome) {
                return;
            }

            const triggerY = 140;
            const katalogEl = document.getElementById('katalog');
            const whatsNewEl = document.getElementById('whats-new');
            const isNearBottom =
                scrollableHeight > 0 && scrollY >= scrollableHeight - 48;

            if (
                whatsNewEl &&
                (whatsNewEl.getBoundingClientRect().top <= triggerY ||
                    isNearBottom)
            ) {
                setActiveHomeSection('whats-new');
                return;
            }

            if (
                katalogEl &&
                katalogEl.getBoundingClientRect().top <= triggerY
            ) {
                setActiveHomeSection('katalog');
                return;
            }

            setActiveHomeSection('home');
        };

        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('resize', handleScroll, { passive: true });

        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleScroll);
        };
    }, [isHome, url]);

    useEffect(() => {
        setMobileMenuOpen(false);
    }, [url]);

    useEffect(() => {
        if (!mobileMenuOpen) {
            return;
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setMobileMenuOpen(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [mobileMenuOpen]);

    const primaryLinks = [
        {
            id: 'home' as const,
            label: 'Home',
            type: 'route' as const,
            route: home(),
            isActive: isHome
                ? activeHomeSection === 'home'
                : currentPath === '/',
        },
        {
            id: 'katalog' as const,
            label: 'Product',
            type: 'section' as const,
            href: `${home.url()}#katalog`,
            isActive: isHome && activeHomeSection === 'katalog',
        },
        {
            id: 'whats-new' as const,
            label: "What's New",
            type: 'section' as const,
            href: `${home.url()}#whats-new`,
            isActive: isHome
                ? activeHomeSection === 'whats-new'
                : currentPath.startsWith('/whats-new'),
        },
    ];

    const productLinks = [
        {
            label: 'Pocket WiFi',
            route: pocketWifi(),
            isActive: currentPath === pocketWifi.url(),
        },
        {
            label: 'eSIM',
            route: esim(),
            isActive: currentPath === esim.url(),
        },
        {
            label: 'SIM',
            route: javasim(),
            isActive: currentPath === javasim.url(),
        },
    ];

    const isTrackActive =
        currentPath === track.url() || currentPath.startsWith('/orders/');

    const handleHomeClick = (event: MouseEvent<Element>) => {
        setMobileMenuOpen(false);

        if (!isHome) {
            return;
        }

        event.preventDefault();
        setActiveHomeSection('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        window.history.replaceState(null, '', home.url());
    };

    const handleSectionClick = (
        event: MouseEvent<HTMLAnchorElement>,
        sectionId: Exclude<HomeSectionId, 'home'>,
    ) => {
        setMobileMenuOpen(false);

        if (!isHome) {
            return;
        }

        const targetElement = document.getElementById(sectionId);

        if (targetElement) {
            event.preventDefault();
            setActiveHomeSection(sectionId);
            targetElement.scrollIntoView({
                behavior: 'smooth',
                block: 'start',
            });
            window.history.replaceState(null, '', `#${sectionId}`);
        }
    };

    return (
        <>
            {mobileMenuOpen && (
                <div
                    aria-hidden="true"
                    onClick={() => setMobileMenuOpen(false)}
                    className="fixed inset-0 z-30 bg-slate-950/45 lg:hidden"
                />
            )}

            <header
                className={cn(
                    'sticky top-0 z-40 border-b transition-all duration-300',
                    isScrolled
                        ? 'border-sky-400/25 bg-[#0C1E35] shadow-xl shadow-slate-950/25'
                        : 'border-white/10 bg-[#0C1E35]',
                )}
            >
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    {/* Left: Brand Logo */}
                    <Link
                        href={home()}
                        className="inline-flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:ring-2 focus-visible:ring-[#FFE600] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1E35] focus-visible:outline-none"
                    >
                        <img
                            src="/assets/image/javamifi-logo.png"
                            alt="JavaMifi"
                            className="h-8 w-auto object-contain sm:h-9"
                        />
                    </Link>

                    {/* Center: Floating Segmented Pill (Desktop) */}
                    <nav
                        className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1 lg:inline-flex"
                        aria-label="Navigasi utama"
                    >
                        {primaryLinks.map((item) => {
                            if (item.type === 'route') {
                                return (
                                    <Link
                                        key={item.id}
                                        href={item.route}
                                        onClick={handleHomeClick}
                                        aria-current={
                                            item.isActive ? 'page' : undefined
                                        }
                                        className={cn(
                                            'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-[#FFE600] focus-visible:outline-none',
                                            item.isActive
                                                ? 'bg-sky-600 font-semibold text-white shadow-xs'
                                                : 'font-medium text-slate-300 hover:bg-white/10 hover:text-white',
                                        )}
                                    >
                                        {item.isActive && (
                                            <span
                                                aria-hidden="true"
                                                className="h-1.5 w-1.5 rounded-full bg-[#FFE600]"
                                            />
                                        )}
                                        <span>{item.label}</span>
                                    </Link>
                                );
                            }

                            return isHome ? (
                                <a
                                    key={item.id}
                                    href={`#${item.id}`}
                                    aria-current={
                                        item.isActive ? 'location' : undefined
                                    }
                                    onClick={(event) =>
                                        handleSectionClick(event, item.id)
                                    }
                                    className={cn(
                                        'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-[#FFE600] focus-visible:outline-none',
                                        item.isActive
                                            ? 'bg-sky-600 font-semibold text-white shadow-xs'
                                            : 'font-medium text-slate-300 hover:bg-white/10 hover:text-white',
                                    )}
                                >
                                    {item.isActive && (
                                        <span
                                            aria-hidden="true"
                                            className="h-1.5 w-1.5 rounded-full bg-[#FFE600]"
                                        />
                                    )}
                                    <span>{item.label}</span>
                                </a>
                            ) : (
                                <Link
                                    key={item.id}
                                    href={item.href}
                                    aria-current={
                                        item.isActive ? 'page' : undefined
                                    }
                                    className={cn(
                                        'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-[#FFE600] focus-visible:outline-none',
                                        item.isActive
                                            ? 'bg-sky-600 font-semibold text-white shadow-xs'
                                            : 'font-medium text-slate-300 hover:bg-white/10 hover:text-white',
                                    )}
                                >
                                    {item.isActive && (
                                        <span
                                            aria-hidden="true"
                                            className="h-1.5 w-1.5 rounded-full bg-[#FFE600]"
                                        />
                                    )}
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}

                        <span
                            aria-hidden="true"
                            className="mx-1 h-4 w-px bg-white/15"
                        />

                        {productLinks.map((item) => (
                            <Link
                                key={item.route.url}
                                href={item.route}
                                aria-current={
                                    item.isActive ? 'page' : undefined
                                }
                                className={cn(
                                    'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-[#FFE600] focus-visible:outline-none',
                                    item.isActive
                                        ? 'bg-sky-600 font-semibold text-white shadow-xs'
                                        : 'font-medium text-slate-300 hover:bg-white/10 hover:text-white',
                                )}
                            >
                                {item.isActive && (
                                    <span
                                        aria-hidden="true"
                                        className="h-1.5 w-1.5 rounded-full bg-[#FFE600]"
                                    />
                                )}
                                <span>{item.label}</span>
                            </Link>
                        ))}
                    </nav>

                    {/* Right: Order Tracking & Mobile Menu */}
                    <div className="flex shrink-0 items-center gap-2">
                        {/* Compact Mobile Track Pill */}
                        <Link
                            href={track()}
                            aria-current={isTrackActive ? 'page' : undefined}
                            aria-label="Lacak Pesanan"
                            className={cn(
                                'inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1E35] focus-visible:outline-none md:hidden',
                                isTrackActive
                                    ? 'border-sky-400/50 bg-sky-600 font-semibold text-white'
                                    : 'border-white/15 bg-white/[0.06] text-slate-100 hover:border-sky-400/45 hover:bg-white/10 hover:text-white',
                            )}
                        >
                            <PackageSearch
                                className={cn(
                                    'h-3.5 w-3.5 shrink-0',
                                    isTrackActive
                                        ? 'text-[#FFE600]'
                                        : 'text-sky-400',
                                )}
                                aria-hidden="true"
                            />
                            <span>Lacak</span>
                        </Link>

                        {/* Desktop/Tablet Track Pill (Refined Secondary Utility Action) */}
                        <Link
                            href={track()}
                            aria-current={isTrackActive ? 'page' : undefined}
                            className={cn(
                                'group hidden h-9 items-center gap-2 rounded-full border px-3.5 text-xs font-medium whitespace-nowrap transition-all duration-150 focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1E35] focus-visible:outline-none md:inline-flex',
                                isTrackActive
                                    ? 'border-sky-400/50 bg-sky-600 font-semibold text-white shadow-xs'
                                    : 'border-white/15 bg-white/[0.06] text-slate-100 hover:border-sky-400/45 hover:bg-white/10 hover:text-white',
                            )}
                        >
                            <PackageSearch
                                className={cn(
                                    'h-3.5 w-3.5 shrink-0 transition-colors duration-150',
                                    isTrackActive
                                        ? 'text-[#FFE600]'
                                        : 'text-sky-400 group-hover:text-[#FFE600]',
                                )}
                                aria-hidden="true"
                            />
                            <span>Lacak Pesanan</span>
                            <ArrowUpRight
                                className={cn(
                                    'h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5',
                                    isTrackActive
                                        ? 'text-sky-100'
                                        : 'text-slate-400 group-hover:text-white',
                                )}
                                aria-hidden="true"
                            />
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
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#FFE600] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1E35] focus-visible:outline-none lg:hidden"
                        >
                            {mobileMenuOpen ? (
                                <X className="h-5 w-5" aria-hidden="true" />
                            ) : (
                                <Menu className="h-5 w-5" aria-hidden="true" />
                            )}
                        </button>
                    </div>
                </div>

                {/* Mobile Navigation Drawer */}
                {mobileMenuOpen && (
                    <div className="border-t border-white/10 bg-[#091729] px-4 py-4 lg:hidden">
                        <nav
                            className="flex flex-col gap-1.5"
                            aria-label="Navigasi mobile"
                        >
                            {primaryLinks.map((item) => {
                                if (item.type === 'route') {
                                    return (
                                        <Link
                                            key={item.id}
                                            href={item.route}
                                            onClick={handleHomeClick}
                                            aria-current={
                                                item.isActive
                                                    ? 'page'
                                                    : undefined
                                            }
                                            className={cn(
                                                'flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-[#FFE600] focus-visible:outline-none',
                                                item.isActive
                                                    ? 'border-sky-400/30 bg-sky-600/30 font-semibold text-white'
                                                    : 'border-transparent font-medium text-slate-200 hover:bg-white/5 hover:text-white',
                                            )}
                                        >
                                            <span>{item.label}</span>
                                            {item.isActive && (
                                                <span
                                                    aria-hidden="true"
                                                    className="h-2 w-2 rounded-full bg-[#FFE600]"
                                                />
                                            )}
                                        </Link>
                                    );
                                }

                                return isHome ? (
                                    <a
                                        key={item.id}
                                        href={`#${item.id}`}
                                        aria-current={
                                            item.isActive
                                                ? 'location'
                                                : undefined
                                        }
                                        onClick={(event) =>
                                            handleSectionClick(event, item.id)
                                        }
                                        className={cn(
                                            'flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-[#FFE600] focus-visible:outline-none',
                                            item.isActive
                                                ? 'border-sky-400/30 bg-sky-600/30 font-semibold text-white'
                                                : 'border-transparent font-medium text-slate-200 hover:bg-white/5 hover:text-white',
                                        )}
                                    >
                                        <span>{item.label}</span>
                                        {item.isActive && (
                                            <span
                                                aria-hidden="true"
                                                className="h-2 w-2 rounded-full bg-[#FFE600]"
                                            />
                                        )}
                                    </a>
                                ) : (
                                    <Link
                                        key={item.id}
                                        href={item.href}
                                        aria-current={
                                            item.isActive ? 'page' : undefined
                                        }
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={cn(
                                            'flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-[#FFE600] focus-visible:outline-none',
                                            item.isActive
                                                ? 'border-sky-400/30 bg-sky-600/30 font-semibold text-white'
                                                : 'border-transparent font-medium text-slate-200 hover:bg-white/5 hover:text-white',
                                        )}
                                    >
                                        <span>{item.label}</span>
                                        {item.isActive && (
                                            <span
                                                aria-hidden="true"
                                                className="h-2 w-2 rounded-full bg-[#FFE600]"
                                            />
                                        )}
                                    </Link>
                                );
                            })}

                            <div className="my-1.5 border-t border-white/10" />

                            {productLinks.map((item) => (
                                <Link
                                    key={item.route.url}
                                    href={item.route}
                                    aria-current={
                                        item.isActive ? 'page' : undefined
                                    }
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={cn(
                                        'flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-[#FFE600] focus-visible:outline-none',
                                        item.isActive
                                            ? 'border-sky-400/30 bg-sky-600/30 font-semibold text-white'
                                            : 'border-transparent font-medium text-slate-200 hover:bg-white/5 hover:text-white',
                                    )}
                                >
                                    <span>{item.label}</span>
                                    {item.isActive && (
                                        <span
                                            aria-hidden="true"
                                            className="h-2 w-2 rounded-full bg-[#FFE600]"
                                        />
                                    )}
                                </Link>
                            ))}

                            <div className="my-1.5 border-t border-white/10" />

                            <Link
                                href={track()}
                                aria-current={
                                    isTrackActive ? 'page' : undefined
                                }
                                onClick={() => setMobileMenuOpen(false)}
                                className={cn(
                                    'group inline-flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:outline-none',
                                    isTrackActive
                                        ? 'border-sky-400/40 bg-sky-600 font-semibold text-white'
                                        : 'border-white/15 bg-white/[0.06] text-slate-100 hover:border-sky-400/40 hover:bg-white/10 hover:text-white',
                                )}
                            >
                                <span className="inline-flex items-center gap-2.5">
                                    <PackageSearch
                                        className={cn(
                                            'h-4 w-4 shrink-0',
                                            isTrackActive
                                                ? 'text-[#FFE600]'
                                                : 'text-sky-400',
                                        )}
                                        aria-hidden="true"
                                    />
                                    <span>Lacak Pesanan</span>
                                </span>
                                <ArrowUpRight
                                    className={cn(
                                        'h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5',
                                        isTrackActive
                                            ? 'text-sky-100'
                                            : 'text-slate-400',
                                    )}
                                    aria-hidden="true"
                                />
                            </Link>
                        </nav>
                    </div>
                )}

                {/* Subtle Scroll Progress Indicator */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] overflow-hidden bg-transparent"
                >
                    <div
                        style={{
                            transform: `scaleX(${scrollProgress})`,
                            opacity: scrollProgress > 0.005 ? 1 : 0,
                        }}
                        className="h-full w-full origin-left bg-gradient-to-r from-[#009FE3] to-[#FFE600] transition-opacity duration-200"
                    />
                </div>
            </header>
        </>
    );
}

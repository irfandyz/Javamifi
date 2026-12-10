import { Link, router, usePage } from '@inertiajs/react';
import {
    Activity,
    AlertCircle,
    CheckCircle2,
    ChevronDown,
    ExternalLink,
    LayoutDashboard,
    LogOut,
    Menu,
    Newspaper,
    Package,
    ShieldCheck,
    ShoppingBag,
    X,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { InitialsAvatar } from '@/components/admin/initials-avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { home, logout } from '@/routes';
import { dashboard as adminDashboard } from '@/routes/admin';
import { index as articlesIndex } from '@/routes/admin/articles';
import { index as automationLogsIndex } from '@/routes/admin/automation-logs';
import { index as ordersIndex } from '@/routes/admin/orders';
import { index as productsIndex } from '@/routes/admin/products';
import type { Auth } from '@/types';
import type { AdminFlash } from '@/types/admin';

interface AdminLayoutProps {
    title: string;
    subtitle?: string;
    actions?: ReactNode;
    children: ReactNode;
}

interface SharedAdminProps {
    auth: Auth;
    flash?: AdminFlash;
    [key: string]: unknown;
}

const NAV_ITEMS = [
    {
        label: 'Dashboard',
        href: adminDashboard,
        matchPrefix: '/admin/dashboard',
        icon: LayoutDashboard,
    },
    {
        label: 'Produk',
        href: productsIndex,
        matchPrefix: '/admin/products',
        icon: Package,
    },
    {
        label: 'Pesanan',
        href: ordersIndex,
        matchPrefix: '/admin/orders',
        icon: ShoppingBag,
    },
    {
        label: "What's New",
        href: articlesIndex,
        matchPrefix: '/admin/articles',
        icon: Newspaper,
    },
    {
        label: 'Log Otomatisasi',
        href: automationLogsIndex,
        matchPrefix: '/admin/automation-logs',
        icon: Activity,
    },
] as const;

export default function AdminLayout({
    title,
    subtitle,
    actions,
    children,
}: AdminLayoutProps) {
    const page = usePage<SharedAdminProps>();
    const { auth, flash } = page.props;
    const currentUrl = page.url;

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [dismissedFlash, setDismissedFlash] = useState<string | null>(null);
    const [loggingOut, setLoggingOut] = useState(false);

    const flashKey = `${flash?.success ?? ''}|${flash?.error ?? ''}`;

    useEffect(() => {
        setDismissedFlash(null);
    }, [flashKey]);

    useEffect(() => {
        setMobileMenuOpen(false);
    }, [currentUrl]);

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

    const visibleSuccess =
        flash?.success && dismissedFlash !== flashKey ? flash.success : null;
    const visibleError =
        flash?.error && dismissedFlash !== flashKey ? flash.error : null;

    const handleLogout = () => {
        setLoggingOut(true);
        router.post(
            logout.url(),
            {},
            {
                onFinish: () => setLoggingOut(false),
            },
        );
    };

    const isNavActive = (matchPrefix: string) =>
        currentUrl === matchPrefix ||
        currentUrl.startsWith(`${matchPrefix}?`) ||
        currentUrl.startsWith(`${matchPrefix}/`);

    return (
        <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900 antialiased">
            {mobileMenuOpen && (
                <div
                    aria-hidden="true"
                    onClick={() => setMobileMenuOpen(false)}
                    className="fixed inset-0 z-30 bg-slate-950/45 lg:hidden"
                />
            )}

            {/* Sticky Dark Maritime Topbar */}
            <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0C1E35] text-white shadow-lg shadow-slate-950/15">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    {/* Left: Brand Logo + Admin CMS Identity Pill */}
                    <Link
                        href={adminDashboard()}
                        className="inline-flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:outline-none"
                    >
                        <img
                            src="/assets/image/javamifi-logo.png"
                            alt="JavaMifi"
                            className="h-7 w-auto object-contain sm:h-8"
                        />
                        <span
                            aria-hidden="true"
                            className="h-5 w-px bg-white/15"
                        />
                    </Link>

                    {/* Center: Floating Segmented Navigation Pill (Desktop) */}
                    <nav
                        aria-label="Menu Admin CMS"
                        className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1 lg:inline-flex"
                    >
                        {NAV_ITEMS.map((item) => {
                            const Icon = item.icon;
                            const active = isNavActive(item.matchPrefix);

                            return (
                                <Link
                                    key={item.matchPrefix}
                                    href={item.href()}
                                    aria-current={active ? 'page' : undefined}
                                    className={cn(
                                        'inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none',
                                        active
                                            ? 'bg-sky-600 font-semibold text-white shadow-xs'
                                            : 'font-medium text-slate-300 hover:bg-white/10 hover:text-white',
                                    )}
                                >
                                    <Icon
                                        className="h-3.5 w-3.5 shrink-0"
                                        aria-hidden="true"
                                    />
                                    <span>{item.label}</span>
                                    {active && (
                                        <span
                                            aria-hidden="true"
                                            className="h-1.5 w-1.5 rounded-full bg-amber-400"
                                        />
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Right: Unified Admin Account Dropdown & Mobile Trigger */}
                    <div className="flex shrink-0 items-center gap-2">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    type="button"
                                    aria-label="Menu akun admin"
                                    className="hidden items-center gap-2 rounded-full border border-white/15 bg-white/5 py-1 pr-3 pl-1.5 text-xs font-medium text-slate-100 transition-colors hover:border-sky-400/50 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:outline-none lg:inline-flex"
                                >
                                    <InitialsAvatar
                                        name={auth.user.name}
                                        className="h-7 w-7 border-sky-400/35 bg-sky-500/20 text-sky-100"
                                    />
                                    <span className="hidden max-w-[130px] truncate xl:inline">
                                        {auth.user.name}
                                    </span>
                                    <ChevronDown
                                        className="h-3.5 w-3.5 text-slate-400"
                                        aria-hidden="true"
                                    />
                                </button>
                            </DropdownMenuTrigger>

                            <DropdownMenuContent
                                align="end"
                                sideOffset={8}
                                className="w-64 rounded-2xl border border-slate-200 bg-white p-1.5 text-slate-900 shadow-xl"
                            >
                                <DropdownMenuLabel className="px-2.5 py-2 font-normal">
                                    <div className="flex items-center gap-2.5">
                                        <InitialsAvatar
                                            name={auth.user.name}
                                            className="h-8 w-8"
                                        />
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-xs font-semibold text-slate-900">
                                                {auth.user.name}
                                            </p>
                                            <p className="truncate text-[11px] text-slate-500">
                                                {auth.user.email}
                                            </p>
                                        </div>
                                    </div>
                                    <span className="mt-2 inline-flex items-center gap-1 rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700">
                                        <ShieldCheck
                                            className="h-3 w-3"
                                            aria-hidden="true"
                                        />
                                        <span>Administrator</span>
                                    </span>
                                </DropdownMenuLabel>

                                <DropdownMenuSeparator className="my-1 bg-slate-100" />

                                <DropdownMenuItem
                                    asChild
                                    className="cursor-pointer rounded-xl px-2.5 py-2 text-xs font-medium text-slate-700 focus:bg-sky-50 focus:text-sky-700"
                                >
                                    <a
                                        href={home.url()}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <ExternalLink
                                            className="h-3.5 w-3.5 text-slate-400"
                                            aria-hidden="true"
                                        />
                                        <span>Buka Storefront</span>
                                    </a>
                                </DropdownMenuItem>

                                <DropdownMenuSeparator className="my-1 bg-slate-100" />

                                <DropdownMenuItem
                                    disabled={loggingOut}
                                    onSelect={(event) => {
                                        event.preventDefault();
                                        handleLogout();
                                    }}
                                    className="cursor-pointer rounded-xl px-2.5 py-2 text-xs font-semibold text-rose-600 focus:bg-rose-50 focus:text-rose-700"
                                >
                                    <LogOut
                                        className="h-3.5 w-3.5 text-rose-500"
                                        aria-hidden="true"
                                    />
                                    <span>
                                        {loggingOut
                                            ? 'Keluar...'
                                            : 'Keluar dari Admin'}
                                    </span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen((prev) => !prev)}
                            aria-expanded={mobileMenuOpen}
                            aria-label={
                                mobileMenuOpen
                                    ? 'Tutup menu navigasi'
                                    : 'Buka menu navigasi'
                            }
                            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-200 transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none lg:hidden"
                        >
                            {mobileMenuOpen ? (
                                <X className="h-5 w-5" aria-hidden="true" />
                            ) : (
                                <Menu className="h-5 w-5" aria-hidden="true" />
                            )}
                        </button>
                    </div>
                </div>

                {/* Mobile Dropdown Drawer */}
                {mobileMenuOpen && (
                    <div className="border-t border-white/10 bg-[#091729] lg:hidden">
                        <div className="mx-auto max-w-7xl space-y-3 px-4 py-4 sm:px-6">
                            <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200">
                                <InitialsAvatar
                                    name={auth.user.name}
                                    className="h-7 w-7 border-sky-400/35 bg-sky-500/20 text-sky-100"
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-semibold text-white">
                                        {auth.user.name}
                                    </p>
                                    <p className="truncate text-[11px] text-slate-400">
                                        {auth.user.email}
                                    </p>
                                </div>
                                <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-sky-400/30 bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-300">
                                    <ShieldCheck
                                        className="h-3 w-3"
                                        aria-hidden="true"
                                    />
                                    <span>Admin</span>
                                </span>
                            </div>

                            <nav
                                aria-label="Navigasi Admin Mobile"
                                className="grid grid-cols-1 gap-1.5 sm:grid-cols-2"
                            >
                                {NAV_ITEMS.map((item) => {
                                    const Icon = item.icon;
                                    const active = isNavActive(
                                        item.matchPrefix,
                                    );

                                    return (
                                        <Link
                                            key={item.matchPrefix}
                                            href={item.href()}
                                            aria-current={
                                                active ? 'page' : undefined
                                            }
                                            onClick={() =>
                                                setMobileMenuOpen(false)
                                            }
                                            className={cn(
                                                'flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm transition-colors',
                                                active
                                                    ? 'bg-sky-600 font-semibold text-white'
                                                    : 'bg-white/5 font-medium text-slate-300 hover:bg-white/10 hover:text-white',
                                            )}
                                        >
                                            <span className="inline-flex items-center gap-2.5">
                                                <Icon
                                                    className="h-4 w-4 shrink-0"
                                                    aria-hidden="true"
                                                />
                                                <span>{item.label}</span>
                                            </span>
                                            {active && (
                                                <span
                                                    aria-hidden="true"
                                                    className="h-1.5 w-1.5 rounded-full bg-amber-400"
                                                />
                                            )}
                                        </Link>
                                    );
                                })}
                            </nav>

                            <div className="flex items-center gap-2 border-t border-white/10 pt-3">
                                <a
                                    href={home.url()}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white"
                                >
                                    <ExternalLink
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                    />
                                    <span>Storefront</span>
                                </a>

                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    disabled={loggingOut}
                                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/20 hover:text-white disabled:opacity-60"
                                >
                                    <LogOut
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                    />
                                    <span>
                                        {loggingOut ? 'Keluar...' : 'Keluar'}
                                    </span>
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </header>

            {/* Page Header Strip */}
            <div className="border-b border-slate-200 bg-white">
                <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                    <div className="min-w-0">
                        <h1 className="font-display text-xl font-bold tracking-tight text-slate-900">
                            {title}
                        </h1>
                        {subtitle && (
                            <p className="mt-0.5 text-sm text-slate-500">
                                {subtitle}
                            </p>
                        )}
                    </div>

                    {actions && (
                        <div className="flex shrink-0 items-center gap-3">
                            {actions}
                        </div>
                    )}
                </div>
            </div>

            {/* Body Workspace */}
            <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 lg:px-8">
                {visibleSuccess && (
                    <div
                        role="status"
                        className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
                    >
                        <div className="flex items-start gap-2.5">
                            <CheckCircle2
                                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                                aria-hidden="true"
                            />
                            <span>{visibleSuccess}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setDismissedFlash(flashKey)}
                            aria-label="Tutup notifikasi"
                            className="rounded-md p-0.5 text-emerald-700 transition-colors hover:bg-emerald-100"
                        >
                            <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                    </div>
                )}

                {visibleError && (
                    <div
                        role="alert"
                        className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
                    >
                        <div className="flex items-start gap-2.5">
                            <AlertCircle
                                className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
                                aria-hidden="true"
                            />
                            <span>{visibleError}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => setDismissedFlash(flashKey)}
                            aria-label="Tutup pesan kesalahan"
                            className="rounded-md p-0.5 text-rose-700 transition-colors hover:bg-rose-100"
                        >
                            <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                    </div>
                )}

                {children}
            </main>
        </div>
    );
}

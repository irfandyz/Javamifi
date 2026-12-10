import { Head, Link, router, usePoll } from '@inertiajs/react';
import {
    Activity,
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    Cpu,
    CreditCard,
    LayoutTemplate,
    Newspaper,
    Package,
    Plus,
    ShoppingBag,
    Smartphone,
    Wallet,
    Wifi,
} from 'lucide-react';
import { useState } from 'react';
import { InitialsAvatar } from '@/components/admin/initials-avatar';
import { LiveSyncIndicator } from '@/components/admin/live-sync-indicator';
import { StatusBadge } from '@/components/storefront/status-badge';
import AdminLayout from '@/layouts/admin-layout';
import {
    create as createArticle,
    edit as editArticle,
    index as articlesIndex,
} from '@/routes/admin/articles';
import { index as automationLogsIndex } from '@/routes/admin/automation-logs';
import { index as ordersIndex } from '@/routes/admin/orders';
import { index as productsIndex } from '@/routes/admin/products';
import type { AdminDashboardProps } from '@/types/admin';
import { formatIdr, getArticleLayoutLabel } from '@/types/storefront';

const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
});

function formatOrderDate(iso: string | null): string {
    if (!iso) {
        return '-';
    }

    const parsed = new Date(iso);

    if (Number.isNaN(parsed.getTime())) {
        return iso;
    }

    return dateTimeFormatter.format(parsed);
}

function calculateClampedPercentage(
    numerator: number,
    denominator: number,
): number {
    if (denominator === 0 || denominator < 0) {
        return 0;
    }

    const raw = (numerator / denominator) * 100;

    if (!Number.isFinite(raw)) {
        return 0;
    }

    return Math.min(100, Math.max(0, raw));
}

function formatPercentage(value: number): string {
    const clamped = Math.min(100, Math.max(0, value));
    const rounded = Math.round(clamped * 10) / 10;

    return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1)}%`;
}

const shortDateFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
});

function formatShortDate(iso: string | null): string {
    if (!iso) {
        return '-';
    }

    const parsed = new Date(iso);

    if (Number.isNaN(parsed.getTime())) {
        return '-';
    }

    return shortDateFormatter.format(parsed);
}

function DashboardArticleThumb({
    src,
    alt,
}: {
    src: string | null;
    alt: string;
}) {
    const [failedUrl, setFailedUrl] = useState<string | null>(null);

    if (!src || failedUrl === src) {
        return (
            <span className="inline-flex h-11 w-16 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-[#0C1E35] text-sky-300">
                <Newspaper className="h-4 w-4" aria-hidden="true" />
            </span>
        );
    }

    return (
        <img
            src={src}
            alt={alt}
            onError={() => setFailedUrl(src)}
            className="h-11 w-16 shrink-0 rounded-xl border border-slate-200 object-cover"
        />
    );
}

export default function AdminDashboard({
    metrics,
    recentOrders,
    recentArticles,
}: AdminDashboardProps) {
    usePoll(10000);

    const standardKpiCards = [
        {
            label: 'Total Pesanan',
            value: metrics.total_orders.toLocaleString('id-ID'),
            helper: 'Seluruh transaksi tercatat',
            icon: ShoppingBag,
            iconBg: 'bg-sky-50 text-sky-700 border-sky-200/80',
            topAccent: 'border-t-sky-600',
        },
        {
            label: 'Pesanan Terbayar (PAID)',
            value: metrics.paid_orders.toLocaleString('id-ID'),
            helper: 'Terverifikasi DOKU',
            icon: CreditCard,
            iconBg: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
            topAccent: 'border-t-emerald-500',
        },
        {
            label: 'Terpenuhi (FULFILLED)',
            value: metrics.fulfilled_orders.toLocaleString('id-ID'),
            helper: 'eSIM / Booking terkirim',
            icon: CheckCircle2,
            iconBg: 'bg-teal-50 text-teal-700 border-teal-200/80',
            topAccent: 'border-t-teal-500',
        },
    ];

    const paymentRate = calculateClampedPercentage(
        metrics.paid_orders,
        metrics.total_orders,
    );
    const fulfillmentRate = calculateClampedPercentage(
        metrics.fulfilled_orders,
        metrics.paid_orders,
    );

    const hasFailedAutomations = metrics.failed_automations > 0;

    return (
        <AdminLayout
            title="Dashboard Ringkasan"
            subtitle="Pantau performa pesanan, katalog produk, artikel What's New, dan status pemenuhan."
            actions={<LiveSyncIndicator />}
        >
            <Head title="Dashboard Admin CMS" />

            {/* 4 KPI Cards (3 Standard Surface + 1 Featured Maritime Revenue Card) */}
            <section
                aria-label="Ringkasan metrik utama"
                className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4"
            >
                {standardKpiCards.map((card) => {
                    const Icon = card.icon;

                    return (
                        <div
                            key={card.label}
                            className={`rounded-2xl border border-t-2 border-slate-200 ${card.topAccent} bg-white p-5 shadow-xs transition-colors hover:border-slate-300`}
                        >
                            <div className="flex items-start justify-between gap-3">
                                <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                                    {card.label}
                                </p>
                                <span
                                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${card.iconBg}`}
                                >
                                    <Icon
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                </span>
                            </div>

                            <p className="mt-3 font-display text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                                {card.value}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                                {card.helper}
                            </p>
                        </div>
                    );
                })}

                {/* Featured Maritime Revenue Card */}
                <div className="rounded-2xl border border-[#0C1E35] bg-[#0C1E35] p-5 text-white shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                        <p className="text-xs font-medium tracking-wide text-sky-200/80 uppercase">
                            Total Pendapatan (IDR)
                        </p>
                        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-400/15 text-amber-300">
                            <Wallet className="h-4 w-4" aria-hidden="true" />
                        </span>
                    </div>

                    <p className="mt-3 font-display text-2xl font-semibold tracking-tight text-white tabular-nums">
                        {formatIdr(metrics.total_revenue_idr)}
                    </p>
                    <p className="mt-1 text-xs text-sky-200/80">
                        Akumulasi order PAID
                    </p>
                </div>
            </section>

            {/* Operational Conversion & Fulfillment Progress Strip */}
            <section
                aria-label="Rasio konversi dan pemenuhan operasional"
                className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:divide-x md:divide-slate-100">
                    <div className="space-y-2.5">
                        <div className="flex items-baseline justify-between gap-3">
                            <div>
                                <p className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
                                    Rasio Pembayaran
                                </p>
                                <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                                    Payment Rate —{' '}
                                    {metrics.paid_orders.toLocaleString(
                                        'id-ID',
                                    )}{' '}
                                    dari{' '}
                                    {metrics.total_orders.toLocaleString(
                                        'id-ID',
                                    )}{' '}
                                    pesanan terbayar
                                </p>
                            </div>
                            <span className="font-display text-lg font-semibold text-emerald-700 tabular-nums">
                                {formatPercentage(paymentRate)}
                            </span>
                        </div>
                        <div
                            role="progressbar"
                            aria-label="Rasio Pembayaran"
                            aria-valuenow={Math.round(paymentRate)}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
                        >
                            <div
                                className="h-full rounded-full bg-emerald-500 transition-[width] duration-300"
                                style={{ width: `${paymentRate}%` }}
                            />
                        </div>
                    </div>

                    <div className="space-y-2.5 md:pl-6">
                        <div className="flex items-baseline justify-between gap-3">
                            <div>
                                <p className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
                                    Rasio Pemenuhan
                                </p>
                                <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                                    Fulfillment Rate —{' '}
                                    {metrics.fulfilled_orders.toLocaleString(
                                        'id-ID',
                                    )}{' '}
                                    dari{' '}
                                    {metrics.paid_orders.toLocaleString(
                                        'id-ID',
                                    )}{' '}
                                    pesanan PAID terpenuhi
                                </p>
                            </div>
                            <span className="font-display text-lg font-semibold text-sky-700 tabular-nums">
                                {formatPercentage(fulfillmentRate)}
                            </span>
                        </div>
                        <div
                            role="progressbar"
                            aria-label="Rasio Pemenuhan"
                            aria-valuenow={Math.round(fulfillmentRate)}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
                        >
                            <div
                                className="h-full rounded-full bg-sky-600 transition-[width] duration-300"
                                style={{ width: `${fulfillmentRate}%` }}
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* 3 Operational Status Strips */}
            <section
                aria-label="Status operasional"
                className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3"
            >
                <Link
                    href={productsIndex()}
                    className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-xs transition-colors hover:border-sky-300"
                >
                    <div className="flex min-w-0 items-center gap-3.5">
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-sky-700">
                            <Package className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                            <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                                Katalog Aktif
                            </p>
                            <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums">
                                {metrics.active_products} dari{' '}
                                {metrics.total_products} produk tayang
                            </p>
                        </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-sky-700 transition-transform group-hover:translate-x-0.5">
                        <span>Kelola</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                </Link>

                <Link
                    href={articlesIndex()}
                    className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-xs transition-colors hover:border-sky-300"
                >
                    <div className="flex min-w-0 items-center gap-3.5">
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-700">
                            <Newspaper className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                            <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                                Artikel What&apos;s New
                            </p>
                            <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums">
                                {metrics.published_articles} tayang
                                {metrics.draft_articles > 0
                                    ? ` • ${metrics.draft_articles} draft`
                                    : ` dari ${metrics.total_articles} artikel`}
                            </p>
                        </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-sky-700 transition-transform group-hover:translate-x-0.5">
                        <span>Kelola</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                </Link>

                <Link
                    href={automationLogsIndex()}
                    className={`group flex items-center justify-between gap-4 rounded-2xl border bg-white px-5 py-4 shadow-xs transition-colors ${
                        hasFailedAutomations
                            ? 'border-rose-200 hover:border-rose-300'
                            : 'border-slate-200 hover:border-sky-300'
                    }`}
                >
                    <div className="flex min-w-0 items-center gap-3.5">
                        <span
                            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                                hasFailedAutomations
                                    ? 'border-rose-200 bg-rose-50 text-rose-700'
                                    : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            }`}
                        >
                            {hasFailedAutomations ? (
                                <AlertTriangle
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                />
                            ) : (
                                <Activity
                                    className="h-5 w-5"
                                    aria-hidden="true"
                                />
                            )}
                        </span>
                        <div className="min-w-0">
                            <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                                Status Pemrosesan
                            </p>
                            <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums">
                                {hasFailedAutomations
                                    ? `${metrics.failed_automations} log webhook gagal`
                                    : '0 log gagal — webhook normal'}
                            </p>
                        </div>
                    </div>
                    <span
                        className={`inline-flex shrink-0 items-center gap-1 text-xs font-medium transition-transform group-hover:translate-x-0.5 ${
                            hasFailedAutomations
                                ? 'text-rose-700'
                                : 'text-sky-700'
                        }`}
                    >
                        <span>Lihat Log</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                </Link>
            </section>

            {/* Recent Orders Table */}
            <section
                aria-label="5 pesanan terbaru"
                className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
                    <div>
                        <h2 className="font-display text-base font-semibold text-slate-900">
                            5 Pesanan Terbaru
                        </h2>
                        <p className="text-xs text-slate-500">
                            Klik kode atau baris pesanan untuk membuka detail
                            langsung di halaman Manajemen Pesanan.
                        </p>
                    </div>
                    <Link
                        href={ordersIndex()}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-sky-300 hover:text-sky-700"
                    >
                        <span>Semua Pesanan</span>
                        <ArrowRight
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                        />
                    </Link>
                </div>

                {recentOrders.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-400">
                            <ShoppingBag
                                className="h-5 w-5"
                                aria-hidden="true"
                            />
                        </span>
                        <h3 className="mt-4 font-display text-sm font-semibold text-slate-900">
                            Belum ada pesanan masuk
                        </h3>
                        <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                            Pesanan pelanggan dari Storefront JavaMifi Connect
                            akan otomatis tampil di sini setelah checkout
                            dibuat.
                        </p>
                        <Link
                            href={productsIndex()}
                            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-sky-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-sky-600"
                        >
                            <span>Periksa Katalog Produk</span>
                            <ArrowRight
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                            />
                        </Link>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[780px] text-left text-[13px]">
                            <thead className="border-b border-slate-200 bg-slate-50/80">
                                <tr>
                                    <th className="px-4 py-2.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Kode Pesanan
                                    </th>
                                    <th className="px-4 py-2.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Pelanggan
                                    </th>
                                    <th className="px-4 py-2.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Produk
                                    </th>
                                    <th className="px-4 py-2.5 text-right text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Total (IDR)
                                    </th>
                                    <th className="px-4 py-2.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Pembayaran
                                    </th>
                                    <th className="px-4 py-2.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Pemenuhan
                                    </th>
                                    <th className="px-4 py-2.5 text-right text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Waktu
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {recentOrders.map((order) => {
                                    const orderSearchUrl = ordersIndex.url({
                                        query: { q: order.order_code },
                                    });

                                    return (
                                        <tr
                                            key={order.id}
                                            onClick={() =>
                                                router.visit(orderSearchUrl)
                                            }
                                            className="group cursor-pointer transition-colors hover:bg-sky-50/40"
                                        >
                                            <td className="px-4 py-2.5 align-middle">
                                                <Link
                                                    href={orderSearchUrl}
                                                    onClick={(event) =>
                                                        event.stopPropagation()
                                                    }
                                                    className="inline-flex items-center gap-1 font-mono text-xs leading-snug font-semibold text-slate-900 tabular-nums transition-colors group-hover:text-sky-700 hover:underline"
                                                >
                                                    <span>
                                                        {order.order_code}
                                                    </span>
                                                    <ArrowRight
                                                        className="h-3 w-3 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100"
                                                        aria-hidden="true"
                                                    />
                                                </Link>
                                            </td>
                                            <td className="px-4 py-2.5 align-middle">
                                                <div className="flex items-center gap-2">
                                                    <InitialsAvatar
                                                        name={
                                                            order.customer_name
                                                        }
                                                    />
                                                    <span className="text-[13px] leading-snug font-medium text-slate-800">
                                                        {order.customer_name}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-2.5 align-middle">
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] leading-tight font-medium ${
                                                            order.product_type ===
                                                            'esim'
                                                                ? 'border-sky-200 bg-sky-50 text-sky-700'
                                                                : order.product_type ===
                                                                    'javasim'
                                                                  ? 'border-amber-200 bg-amber-50 text-amber-800'
                                                                  : 'border-slate-200 bg-slate-100 text-slate-700'
                                                        }`}
                                                    >
                                                        {order.product_type ===
                                                        'esim' ? (
                                                            <Smartphone
                                                                className="h-3 w-3"
                                                                aria-hidden="true"
                                                            />
                                                        ) : order.product_type ===
                                                          'javasim' ? (
                                                            <Cpu
                                                                className="h-3 w-3"
                                                                aria-hidden="true"
                                                            />
                                                        ) : (
                                                            <Wifi
                                                                className="h-3 w-3"
                                                                aria-hidden="true"
                                                            />
                                                        )}
                                                        <span>
                                                            {order.product_type ===
                                                            'esim'
                                                                ? 'eSIM'
                                                                : order.product_type ===
                                                                    'javasim'
                                                                  ? 'JavaSIM'
                                                                  : 'WiFi'}
                                                        </span>
                                                    </span>
                                                    <span className="max-w-[200px] truncate text-[13px] leading-snug text-slate-700">
                                                        {order.product_name}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-2.5 text-right align-middle text-[13px] leading-snug font-semibold text-slate-900 tabular-nums">
                                                {formatIdr(order.total_idr)}
                                            </td>
                                            <td className="px-4 py-2.5 align-middle">
                                                <StatusBadge
                                                    status={
                                                        order.payment_status
                                                    }
                                                />
                                            </td>
                                            <td className="px-4 py-2.5 align-middle">
                                                <StatusBadge
                                                    status={
                                                        order.fulfillment_status
                                                    }
                                                />
                                            </td>
                                            <td className="px-4 py-2.5 text-right align-middle text-[11px] leading-tight text-slate-500 tabular-nums">
                                                {formatOrderDate(
                                                    order.created_at,
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
            {/* Recent What's New Articles Strip */}
            <section
                aria-label="Artikel What's New terbaru"
                className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3">
                    <div>
                        <h2 className="font-display text-base font-semibold text-slate-900">
                            Artikel What&apos;s New Terbaru
                        </h2>
                        <p className="text-xs text-slate-500">
                            Klik artikel untuk langsung mengedit konten, gambar
                            cover, atau layout tampilannya.
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        <Link
                            href={articlesIndex()}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-sky-300 hover:text-sky-700"
                        >
                            <span>Semua Artikel</span>
                            <ArrowRight
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                            />
                        </Link>
                        <Link
                            href={createArticle()}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0C1E35] px-3 text-xs font-medium text-white shadow-2xs transition-colors hover:bg-sky-700"
                        >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Tulis Artikel</span>
                        </Link>
                    </div>
                </div>

                {recentArticles.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                        <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-400">
                            <Newspaper className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <h3 className="mt-3 font-display text-sm font-semibold text-slate-900">
                            Belum ada artikel What&apos;s New
                        </h3>
                        <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                            Publikasikan panduan perjalanan, tips aktivasi eSIM,
                            atau pengumuman agar slider What&apos;s New tampil
                            di beranda Storefront.
                        </p>
                        <Link
                            href={createArticle()}
                            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#0C1E35] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-sky-700"
                        >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Tulis Artikel Pertama</span>
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 divide-y divide-slate-100 md:grid-cols-3 md:divide-x md:divide-y-0">
                        {recentArticles.map((article) => (
                            <Link
                                key={article.id}
                                href={editArticle.url(article.id)}
                                className="group flex flex-col justify-between gap-3 p-4 transition-colors hover:bg-sky-50/40"
                            >
                                <div className="flex items-start gap-3">
                                    <DashboardArticleThumb
                                        src={article.cover_image_url}
                                        alt={article.title}
                                    />
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <span
                                                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] leading-tight font-medium ${
                                                    article.is_published
                                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                                        : 'border-amber-200 bg-amber-50 text-amber-800'
                                                }`}
                                            >
                                                <span
                                                    aria-hidden="true"
                                                    className={`h-1.5 w-1.5 rounded-full ${
                                                        article.is_published
                                                            ? 'bg-emerald-500'
                                                            : 'bg-amber-500'
                                                    }`}
                                                />
                                                <span>
                                                    {article.is_published
                                                        ? 'Published'
                                                        : 'Draft'}
                                                </span>
                                            </span>
                                            <span className="inline-flex items-center rounded-md border border-sky-200/80 bg-sky-50 px-1.5 py-0.5 text-[10px] font-medium text-sky-700">
                                                {article.category}
                                            </span>
                                        </div>
                                        <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug font-semibold text-slate-900 transition-colors group-hover:text-sky-700">
                                            {article.title}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                                    <span className="inline-flex items-center gap-1 text-slate-600">
                                        <LayoutTemplate
                                            className="h-3 w-3 text-slate-400"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            {getArticleLayoutLabel(
                                                article.layout,
                                            )}
                                        </span>
                                    </span>
                                    <span className="tabular-nums">
                                        {formatShortDate(
                                            article.published_at ??
                                                article.created_at,
                                        )}
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </section>
        </AdminLayout>
    );
}

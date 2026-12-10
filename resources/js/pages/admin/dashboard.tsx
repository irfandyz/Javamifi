import { Head, Link, usePoll } from '@inertiajs/react';
import {
    Activity,
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    Cpu,
    CreditCard,
    Package,
    ShoppingBag,
    Smartphone,
    Wallet,
    Wifi,
} from 'lucide-react';
import { LiveSyncIndicator } from '@/components/admin/live-sync-indicator';
import { StatusBadge } from '@/components/storefront/status-badge';
import AdminLayout from '@/layouts/admin-layout';
import { index as automationLogsIndex } from '@/routes/admin/automation-logs';
import { index as ordersIndex } from '@/routes/admin/orders';
import { index as productsIndex } from '@/routes/admin/products';
import type { AdminDashboardProps } from '@/types/admin';
import { formatIdr } from '@/types/storefront';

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

export default function AdminDashboard({
    metrics,
    recentOrders,
}: AdminDashboardProps) {
    usePoll(10000);

    const kpiCards = [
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
        {
            label: 'Total Pendapatan (IDR)',
            value: formatIdr(metrics.total_revenue_idr),
            helper: 'Akumulasi order PAID',
            icon: Wallet,
            iconBg: 'bg-amber-50 text-amber-700 border-amber-200/80',
            topAccent: 'border-t-amber-400',
        },
    ];

    const hasFailedAutomations = metrics.failed_automations > 0;

    return (
        <AdminLayout
            title="Dashboard Ringkasan"
            subtitle="Pantau performa pesanan, katalog produk, dan status pemenuhan pesanan."
            actions={<LiveSyncIndicator />}
        >
            <Head title="Dashboard Admin CMS" />

            {/* 4 KPI Cards */}
            <section
                aria-label="Ringkasan metrik utama"
                className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4"
            >
                {kpiCards.map((card) => {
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
            </section>

            {/* 2 Operational Status Strips */}
            <section
                aria-label="Status operasional"
                className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2"
            >
                <Link
                    href={productsIndex()}
                    className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-xs transition-colors hover:border-sky-300"
                >
                    <div className="flex items-center gap-3.5">
                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-sky-700">
                            <Package className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                                Katalog Aktif
                            </p>
                            <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums">
                                {metrics.active_products} dari{' '}
                                {metrics.total_products} produk tayang di
                                Storefront
                            </p>
                        </div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 transition-transform group-hover:translate-x-0.5">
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
                    <div className="flex items-center gap-3.5">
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
                        <div>
                            <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                                Status Pemrosesan Pesanan
                            </p>
                            <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums">
                                {hasFailedAutomations
                                    ? `${metrics.failed_automations} log webhook gagal perlu ditinjau`
                                    : '0 log gagal — seluruh webhook berjalan normal'}
                            </p>
                        </div>
                    </div>
                    <span
                        className={`inline-flex items-center gap-1 text-xs font-medium transition-transform group-hover:translate-x-0.5 ${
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
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
                    <div>
                        <h2 className="font-display text-base font-semibold text-slate-900">
                            5 Pesanan Terbaru
                        </h2>
                        <p className="text-xs text-slate-500">
                            Ringkasan transaksi masuk terakhir beserta status
                            pembayaran dan status pemenuhan pesanan.
                        </p>
                    </div>
                    <Link
                        href={ordersIndex()}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-sky-300 hover:text-sky-700"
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
                        <table className="w-full min-w-[760px] text-left text-sm">
                            <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium tracking-wider text-slate-500 uppercase">
                                <tr>
                                    <th className="px-5 py-3">Kode Pesanan</th>
                                    <th className="px-5 py-3">Pelanggan</th>
                                    <th className="px-5 py-3">Produk</th>
                                    <th className="px-5 py-3 text-right">
                                        Total (IDR)
                                    </th>
                                    <th className="px-5 py-3">Pembayaran</th>
                                    <th className="px-5 py-3">Pemenuhan</th>
                                    <th className="px-5 py-3 text-right">
                                        Waktu
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {recentOrders.map((order) => (
                                    <tr
                                        key={order.id}
                                        className="transition-colors hover:bg-slate-50/70"
                                    >
                                        <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-900">
                                            {order.order_code}
                                        </td>
                                        <td className="px-5 py-3.5 font-medium text-slate-800">
                                            {order.customer_name}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${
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
                                                <span className="max-w-[200px] truncate text-slate-700">
                                                    {order.product_name}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3.5 text-right font-semibold text-slate-900 tabular-nums">
                                            {formatIdr(order.total_idr)}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <StatusBadge
                                                status={order.payment_status}
                                            />
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <StatusBadge
                                                status={
                                                    order.fulfillment_status
                                                }
                                            />
                                        </td>
                                        <td className="px-5 py-3.5 text-right text-xs text-slate-500 tabular-nums">
                                            {formatOrderDate(order.created_at)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </AdminLayout>
    );
}

import { Head, Link, router, usePoll } from '@inertiajs/react';
import {
    Activity,
    ArrowRight,
    Calendar,
    Check,
    Copy,
    Cpu,
    CreditCard,
    ExternalLink,
    Eye,
    Loader2,
    Mail,
    MapPin,
    Phone,
    RefreshCw,
    RotateCcw,
    Search,
    ShoppingBag,
    Smartphone,
    Truck,
    User,
    Wifi,
    Zap,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { InitialsAvatar } from '@/components/admin/initials-avatar';
import { LiveSyncIndicator } from '@/components/admin/live-sync-indicator';
import { OrderTimelineStepper } from '@/components/admin/order-timeline-stepper';
import { TablePagination } from '@/components/admin/table-pagination';
import { StatusBadge } from '@/components/storefront/status-badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import AdminLayout from '@/layouts/admin-layout';
import { copyTextToClipboard } from '@/lib/clipboard';
import { index as automationLogsIndex } from '@/routes/admin/automation-logs';
import { retryN8n } from '@/routes/admin/orders';
import { show as storefrontOrderShow } from '@/routes/storefront/orders';
import type { AdminOrderItem, AdminOrdersIndexProps } from '@/types/admin';
import {
    formatIdr,
    formatIndonesianDate,
    getDeliveryMethodLabel,
    type DeliveryMethod,
    type FulfillmentStatus,
    type PaymentStatus,
} from '@/types/storefront';

type QuickFilter = 'all' | 'pending_payment' | 'needs_attention' | 'completed';
type PaymentFilter = 'ALL' | PaymentStatus;
type FulfillmentFilter = 'ALL' | FulfillmentStatus;

const PAYMENT_FILTER_OPTIONS: ReadonlyArray<{
    value: PaymentFilter;
    label: string;
}> = [
    { value: 'ALL', label: 'Semua Pembayaran' },
    { value: 'PENDING', label: 'PENDING' },
    { value: 'PAID', label: 'PAID' },
    { value: 'EXPIRED', label: 'EXPIRED' },
    { value: 'FAILED', label: 'FAILED' },
];

const FULFILLMENT_FILTER_OPTIONS: ReadonlyArray<{
    value: FulfillmentFilter;
    label: string;
}> = [
    { value: 'ALL', label: 'Semua Pemenuhan' },
    { value: 'WAITING', label: 'WAITING' },
    { value: 'PROCESSING', label: 'PROCESSING' },
    { value: 'FULFILLED', label: 'FULFILLED' },
    { value: 'FAILED', label: 'FAILED' },
];

const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
});

function formatDateTime(iso: string | null): string {
    if (!iso) {
        return '-';
    }

    const parsed = new Date(iso);

    if (Number.isNaN(parsed.getTime())) {
        return iso;
    }

    return dateTimeFormatter.format(parsed);
}

function getInitialSearchQuery(): string {
    if (typeof window === 'undefined') {
        return '';
    }

    return new URLSearchParams(window.location.search).get('q')?.trim() ?? '';
}

function DeliveryMethodPill({ method }: { method: DeliveryMethod }) {
    if (method === 'digital') {
        return (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-sky-200 bg-sky-50/80 px-1.5 py-0.5 text-[11px] leading-none font-medium text-sky-700">
                <Zap className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                <span>Digital</span>
            </span>
        );
    }

    if (method === 'airport_pickup') {
        return (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-200 bg-amber-50/80 px-1.5 py-0.5 text-[11px] leading-none font-medium text-amber-800">
                <MapPin className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                <span>Airport Pickup</span>
            </span>
        );
    }

    return (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[11px] leading-none font-medium text-slate-700">
            <Truck className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
            <span>Home Delivery</span>
        </span>
    );
}

export default function AdminOrdersIndex({ orders }: AdminOrdersIndexProps) {
    usePoll(10000);

    const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');
    const [searchQuery, setSearchQuery] = useState<string>(
        getInitialSearchQuery,
    );
    const [paymentFilter, setPaymentFilter] = useState<PaymentFilter>('ALL');
    const [fulfillmentFilter, setFulfillmentFilter] =
        useState<FulfillmentFilter>('ALL');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
    const [retryingOrderId, setRetryingOrderId] = useState<number | null>(null);
    const [copiedCode, setCopiedCode] = useState(false);
    const [copiedRowOrderCode, setCopiedRowOrderCode] = useState<string | null>(
        null,
    );

    const copyRowTimeoutRef = useRef<number | null>(null);
    const copyCodeTimeoutRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (copyRowTimeoutRef.current !== null) {
                window.clearTimeout(copyRowTimeoutRef.current);
            }
            if (copyCodeTimeoutRef.current !== null) {
                window.clearTimeout(copyCodeTimeoutRef.current);
            }
        };
    }, []);

    const quickCounts = useMemo(
        () => ({
            all: orders.length,
            pending_payment: orders.filter(
                (order) => order.payment_status === 'PENDING',
            ).length,
            needs_attention: orders.filter(
                (order) =>
                    order.payment_status === 'PAID' &&
                    order.fulfillment_status !== 'FULFILLED',
            ).length,
            completed: orders.filter(
                (order) => order.fulfillment_status === 'FULFILLED',
            ).length,
        }),
        [orders],
    );

    const quickFilterTabs: ReadonlyArray<{
        key: QuickFilter;
        label: string;
        count: number;
    }> = [
        { key: 'all', label: 'Semua', count: quickCounts.all },
        {
            key: 'pending_payment',
            label: 'Menunggu Bayar',
            count: quickCounts.pending_payment,
        },
        {
            key: 'needs_attention',
            label: 'Perlu Perhatian',
            count: quickCounts.needs_attention,
        },
        { key: 'completed', label: 'Selesai', count: quickCounts.completed },
    ];

    const hasActiveFilters =
        quickFilter !== 'all' ||
        searchQuery.trim() !== '' ||
        paymentFilter !== 'ALL' ||
        fulfillmentFilter !== 'ALL';

    const filteredOrders = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return orders.filter((order) => {
            if (
                quickFilter === 'pending_payment' &&
                order.payment_status !== 'PENDING'
            ) {
                return false;
            }

            if (
                quickFilter === 'needs_attention' &&
                !(
                    order.payment_status === 'PAID' &&
                    order.fulfillment_status !== 'FULFILLED'
                )
            ) {
                return false;
            }

            if (
                quickFilter === 'completed' &&
                order.fulfillment_status !== 'FULFILLED'
            ) {
                return false;
            }

            if (
                paymentFilter !== 'ALL' &&
                order.payment_status !== paymentFilter
            ) {
                return false;
            }

            if (
                fulfillmentFilter !== 'ALL' &&
                order.fulfillment_status !== fulfillmentFilter
            ) {
                return false;
            }

            if (query === '') {
                return true;
            }

            return (
                order.order_code.toLowerCase().includes(query) ||
                order.customer_name.toLowerCase().includes(query) ||
                order.customer_email.toLowerCase().includes(query)
            );
        });
    }, [orders, quickFilter, searchQuery, paymentFilter, fulfillmentFilter]);

    const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
    const safeCurrentPage = Math.min(currentPage, totalPages);

    const paginatedOrders = useMemo(
        () =>
            filteredOrders.slice(
                (safeCurrentPage - 1) * pageSize,
                safeCurrentPage * pageSize,
            ),
        [filteredOrders, safeCurrentPage, pageSize],
    );

    const selectedOrder: AdminOrderItem | null = useMemo(
        () => orders.find((order) => order.id === selectedOrderId) ?? null,
        [orders, selectedOrderId],
    );

    const handleQuickFilterChange = (filter: QuickFilter) => {
        setQuickFilter(filter);
        setCurrentPage(1);
    };

    const handleSearchChange = (value: string) => {
        setSearchQuery(value);
        setCurrentPage(1);
    };

    const handlePaymentFilterChange = (filter: PaymentFilter) => {
        setPaymentFilter(filter);
        setCurrentPage(1);
    };

    const handleFulfillmentFilterChange = (filter: FulfillmentFilter) => {
        setFulfillmentFilter(filter);
        setCurrentPage(1);
    };

    const handlePageSizeChange = (size: number) => {
        setPageSize(size);
        setCurrentPage(1);
    };

    const handleResetFilters = () => {
        setQuickFilter('all');
        setSearchQuery('');
        setPaymentFilter('ALL');
        setFulfillmentFilter('ALL');
        setCurrentPage(1);
    };

    const handleOpenDetail = (order: AdminOrderItem) => {
        setCopiedCode(false);
        setSelectedOrderId(order.id);
    };

    const handleCopyRowOrderCode = async (orderCode: string) => {
        const copied = await copyTextToClipboard(orderCode);

        if (!copied) {
            setCopiedRowOrderCode(null);

            return;
        }

        setCopiedRowOrderCode(orderCode);
        if (copyRowTimeoutRef.current !== null) {
            window.clearTimeout(copyRowTimeoutRef.current);
        }
        copyRowTimeoutRef.current = window.setTimeout(() => {
            setCopiedRowOrderCode(null);
        }, 2000);
    };

    const handleCopyFulfillmentCode = async (code: string) => {
        const copied = await copyTextToClipboard(code);

        if (!copied) {
            setCopiedCode(false);

            return;
        }

        setCopiedCode(true);
        if (copyCodeTimeoutRef.current !== null) {
            window.clearTimeout(copyCodeTimeoutRef.current);
        }
        copyCodeTimeoutRef.current = window.setTimeout(() => {
            setCopiedCode(false);
        }, 2000);
    };

    const handleRetryN8n = (order: AdminOrderItem) => {
        setRetryingOrderId(order.id);
        router.post(
            retryN8n.url(order.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => setRetryingOrderId(null),
            },
        );
    };

    return (
        <AdminLayout
            title="Manajemen Pesanan"
            subtitle="Pantau transaksi pelanggan, verifikasi pembayaran DOKU, dan kelola pemenuhan pesanan."
            actions={<LiveSyncIndicator />}
        >
            <Head title="Manajemen Pesanan — Admin CMS" />

            {/* Unified Table Card: Operational Quick-Filters + Command Bar + Orders Table */}
            <section
                aria-label="Daftar pesanan pelanggan"
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
                {/* Unified Command Header */}
                <div className="border-b border-slate-200 px-4 py-3">
                    <div
                        className="flex flex-wrap items-center gap-1.5"
                        role="tablist"
                        aria-label="Filter cepat operasional pesanan"
                    >
                        {quickFilterTabs.map((tab) => {
                            const isSelected = quickFilter === tab.key;

                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    role="tab"
                                    aria-selected={isSelected}
                                    onClick={() =>
                                        handleQuickFilterChange(tab.key)
                                    }
                                    className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors ${
                                        isSelected
                                            ? 'bg-[#0C1E35] text-white'
                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                                    }`}
                                >
                                    <span>{tab.label}</span>
                                    <span
                                        className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none tabular-nums ${
                                            isSelected
                                                ? 'bg-white/15 text-amber-300'
                                                : 'bg-white text-slate-600'
                                        }`}
                                    >
                                        {tab.count.toLocaleString('id-ID')}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="mt-2.5 flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="relative flex-1 lg:max-w-sm">
                            <Search
                                className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                                aria-hidden="true"
                            />
                            <Input
                                type="search"
                                value={searchQuery}
                                onChange={(e) =>
                                    handleSearchChange(e.target.value)
                                }
                                placeholder="Cari kode pesanan, nama, atau email..."
                                aria-label="Cari pesanan"
                                className="h-8 rounded-lg border-slate-200 pl-8 text-xs"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <select
                                value={paymentFilter}
                                onChange={(e) =>
                                    handlePaymentFilterChange(
                                        e.target.value as PaymentFilter,
                                    )
                                }
                                aria-label="Filter status pembayaran"
                                className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none"
                            >
                                {PAYMENT_FILTER_OPTIONS.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={fulfillmentFilter}
                                onChange={(e) =>
                                    handleFulfillmentFilterChange(
                                        e.target.value as FulfillmentFilter,
                                    )
                                }
                                aria-label="Filter status pemenuhan"
                                className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none"
                            >
                                {FULFILLMENT_FILTER_OPTIONS.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ))}
                            </select>

                            {hasActiveFilters && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={handleResetFilters}
                                    className="h-8 rounded-lg border-slate-200 px-2.5 text-xs text-sky-700 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700"
                                >
                                    <RotateCcw
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                    />
                                    <span>Reset Filter</span>
                                </Button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Orders Table / Empty State */}
                {filteredOrders.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-400">
                            <ShoppingBag
                                className="h-5 w-5"
                                aria-hidden="true"
                            />
                        </span>
                        <h2 className="mt-4 font-display text-sm font-semibold text-slate-900">
                            {orders.length === 0
                                ? 'Belum ada pesanan pelanggan'
                                : 'Tidak ada pesanan yang cocok dengan filter'}
                        </h2>
                        <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                            {orders.length === 0
                                ? 'Pesanan dari Storefront JavaMifi Connect akan tampil di sini secara otomatis setelah pelanggan melakukan checkout.'
                                : 'Ubah kata kunci pencarian atau reset filter operasional, pembayaran, dan pemenuhan untuk melihat pesanan lainnya.'}
                        </p>
                        {hasActiveFilters && (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleResetFilters}
                                className="mt-4 rounded-xl border-slate-200 text-xs"
                            >
                                <RotateCcw
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                />
                                <span>Reset Filter</span>
                            </Button>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[960px] text-left text-[13px]">
                            <thead className="border-b border-slate-200 bg-slate-50/80">
                                <tr>
                                    <th className="px-4 py-2.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Kode Pesanan
                                    </th>
                                    <th className="px-4 py-2.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Pelanggan
                                    </th>
                                    <th className="px-4 py-2.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Produk & Pengiriman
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
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {paginatedOrders.map((order) => {
                                    const isRowCopied =
                                        copiedRowOrderCode === order.order_code;

                                    return (
                                        <tr
                                            key={order.id}
                                            onClick={() =>
                                                handleOpenDetail(order)
                                            }
                                            className="cursor-pointer transition-colors hover:bg-sky-50/40"
                                        >
                                            <td className="px-4 py-2.5 align-middle">
                                                <div className="flex items-center gap-1">
                                                    <p className="font-mono text-xs leading-snug font-semibold text-slate-900 tabular-nums">
                                                        {order.order_code}
                                                    </p>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            void handleCopyRowOrderCode(
                                                                order.order_code,
                                                            );
                                                        }}
                                                        aria-label={`Salin kode pesanan ${order.order_code}`}
                                                        title={
                                                            isRowCopied
                                                                ? 'Tersalin'
                                                                : 'Salin kode pesanan'
                                                        }
                                                        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-transparent text-slate-400 transition-colors hover:border-slate-200 hover:bg-white hover:text-sky-700"
                                                    >
                                                        {isRowCopied ? (
                                                            <Check
                                                                className="h-3 w-3 text-emerald-600"
                                                                aria-hidden="true"
                                                            />
                                                        ) : (
                                                            <Copy
                                                                className="h-3 w-3"
                                                                aria-hidden="true"
                                                            />
                                                        )}
                                                    </button>
                                                </div>
                                                <p className="mt-0.5 text-[11px] leading-tight text-slate-500 tabular-nums">
                                                    {formatDateTime(
                                                        order.created_at,
                                                    )}
                                                </p>
                                            </td>
                                            <td className="px-4 py-2.5 align-middle">
                                                <div className="flex items-center gap-2">
                                                    <InitialsAvatar
                                                        name={
                                                            order.customer_name
                                                        }
                                                    />
                                                    <div className="min-w-0">
                                                        <p className="truncate text-[13px] leading-snug font-medium text-slate-900">
                                                            {
                                                                order.customer_name
                                                            }
                                                        </p>
                                                        <p className="mt-0.5 max-w-[185px] truncate text-[11px] leading-tight text-slate-500">
                                                            {
                                                                order.customer_email
                                                            }
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-2.5 align-middle">
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-1.5">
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
                                                                      : 'Pocket WiFi'}
                                                            </span>
                                                        </span>
                                                        <p className="max-w-[210px] truncate text-[13px] leading-snug font-medium text-slate-800">
                                                            {order.product_name}
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center gap-1.5 whitespace-nowrap">
                                                        <span className="text-[11px] leading-tight text-slate-500 tabular-nums">
                                                            {
                                                                order.product_country
                                                            }{' '}
                                                            ·{' '}
                                                            {
                                                                order.duration_days
                                                            }{' '}
                                                            hari
                                                        </span>
                                                        <DeliveryMethodPill
                                                            method={
                                                                order.delivery_method
                                                            }
                                                        />
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-2.5 text-right align-middle tabular-nums">
                                                <p className="text-[13px] leading-snug font-semibold text-slate-900">
                                                    {formatIdr(order.total_idr)}
                                                </p>
                                                {order.deposit_idr > 0 && (
                                                    <p className="mt-0.5 text-[11px] leading-tight text-slate-500 tabular-nums">
                                                        + Deposit{' '}
                                                        {formatIdr(
                                                            order.deposit_idr,
                                                        )}
                                                    </p>
                                                )}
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
                                            <td className="px-4 py-2.5 text-right align-middle">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleOpenDetail(order);
                                                    }}
                                                    className="h-7 rounded-lg border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700"
                                                >
                                                    <Eye
                                                        className="h-3.5 w-3.5"
                                                        aria-hidden="true"
                                                    />
                                                    <span>Detail</span>
                                                </Button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                <TablePagination
                    currentPage={safeCurrentPage}
                    totalItems={filteredOrders.length}
                    pageSize={pageSize}
                    onPageChange={setCurrentPage}
                    onPageSizeChange={handlePageSizeChange}
                    itemLabel="pesanan"
                />
            </section>

            {/* Order Detail Modal */}
            <Dialog
                open={selectedOrder !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setSelectedOrderId(null);
                        setCopiedCode(false);
                    }
                }}
            >
                <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl border-slate-200 bg-white sm:max-w-2xl">
                    {selectedOrder && (
                        <>
                            <DialogHeader className="border-b border-slate-100 pb-4">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="rounded-lg bg-[#0C1E35] px-2.5 py-1 font-mono text-xs font-semibold text-white tabular-nums">
                                        {selectedOrder.order_code}
                                    </span>
                                    <StatusBadge
                                        status={selectedOrder.payment_status}
                                    />
                                    <StatusBadge
                                        status={
                                            selectedOrder.fulfillment_status
                                        }
                                    />
                                </div>
                                <DialogTitle className="mt-2 font-display text-lg font-semibold text-slate-900">
                                    Detail Pesanan Pelanggan
                                </DialogTitle>
                                <DialogDescription className="text-xs text-slate-500 tabular-nums">
                                    Dibuat{' '}
                                    {formatDateTime(selectedOrder.created_at)} ·{' '}
                                    {selectedOrder.automation_logs_count} log
                                    otomatisasi tercatat
                                </DialogDescription>
                            </DialogHeader>

                            <div className="space-y-4 py-2 text-sm">
                                {/* 4-Step Visual Order Timeline Stepper */}
                                <OrderTimelineStepper
                                    paymentStatus={selectedOrder.payment_status}
                                    fulfillmentStatus={
                                        selectedOrder.fulfillment_status
                                    }
                                    fulfillmentCode={
                                        selectedOrder.fulfillment_code
                                    }
                                />

                                {/* Customer Information */}
                                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                                    <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Informasi Pelanggan
                                    </p>
                                    <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                        <div className="flex items-start gap-2">
                                            <User
                                                className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                                                aria-hidden="true"
                                            />
                                            <div>
                                                <p className="text-[11px] text-slate-500">
                                                    Nama Lengkap
                                                </p>
                                                <p className="font-medium text-slate-900">
                                                    {
                                                        selectedOrder.customer_name
                                                    }
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-2">
                                            <Phone
                                                className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                                                aria-hidden="true"
                                            />
                                            <div>
                                                <p className="text-[11px] text-slate-500">
                                                    WhatsApp
                                                </p>
                                                <p className="font-medium text-slate-900 tabular-nums">
                                                    {
                                                        selectedOrder.customer_whatsapp
                                                    }
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-2 sm:col-span-2">
                                            <Mail
                                                className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                                                aria-hidden="true"
                                            />
                                            <div className="min-w-0">
                                                <p className="text-[11px] text-slate-500">
                                                    Email
                                                </p>
                                                <p className="truncate font-medium text-slate-900">
                                                    {
                                                        selectedOrder.customer_email
                                                    }
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Product & Schedule */}
                                <div className="rounded-xl border border-slate-200 bg-white p-4">
                                    <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Produk, Jadwal & Pengiriman
                                    </p>
                                    <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <div>
                                            <p className="text-[11px] text-slate-500">
                                                Paket
                                            </p>
                                            <p className="font-medium text-slate-900">
                                                {selectedOrder.product_name}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {selectedOrder.product_country}{' '}
                                                ·{' '}
                                                {selectedOrder.product_type ===
                                                'esim'
                                                    ? 'Java eSIM'
                                                    : selectedOrder.product_type ===
                                                        'javasim'
                                                      ? 'JavaSIM'
                                                      : 'Pocket WiFi'}
                                            </p>
                                        </div>
                                        <div className="flex items-start gap-2">
                                            <Calendar
                                                className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                                                aria-hidden="true"
                                            />
                                            <div>
                                                <p className="text-[11px] text-slate-500">
                                                    Keberangkatan & Durasi
                                                </p>
                                                <p className="font-medium text-slate-900 tabular-nums">
                                                    {formatIndonesianDate(
                                                        selectedOrder.departure_date,
                                                    )}{' '}
                                                    (
                                                    {
                                                        selectedOrder.duration_days
                                                    }{' '}
                                                    hari)
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-2 sm:col-span-2">
                                            <MapPin
                                                className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                                                aria-hidden="true"
                                            />
                                            <div>
                                                <p className="text-[11px] text-slate-500">
                                                    Metode Pengiriman
                                                </p>
                                                <p className="font-medium text-slate-900">
                                                    {getDeliveryMethodLabel(
                                                        selectedOrder.delivery_method,
                                                    )}
                                                </p>
                                                {selectedOrder.delivery_address && (
                                                    <p className="mt-1 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700">
                                                        {
                                                            selectedOrder.delivery_address
                                                        }
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Pricing & Payment Breakdown */}
                                <div className="rounded-xl border border-slate-200 bg-white p-4">
                                    <div className="flex items-center justify-between">
                                        <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                            Rincian Pembayaran
                                        </p>
                                        <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                                            <CreditCard
                                                className="h-3 w-3"
                                                aria-hidden="true"
                                            />
                                            <span>
                                                Kurs pilihan:{' '}
                                                {selectedOrder.currency_code}
                                            </span>
                                        </span>
                                    </div>

                                    <dl className="mt-3 space-y-2 text-xs">
                                        <div className="flex items-center justify-between">
                                            <dt className="text-slate-600">
                                                Subtotal Paket (
                                                {selectedOrder.duration_days}{' '}
                                                hari)
                                            </dt>
                                            <dd className="font-medium text-slate-900 tabular-nums">
                                                {formatIdr(
                                                    selectedOrder.subtotal_idr,
                                                )}
                                            </dd>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <dt className="text-slate-600">
                                                Deposit Modem
                                                {selectedOrder.deposit_idr > 0
                                                    ? ' (Refundable)'
                                                    : ''}
                                            </dt>
                                            <dd className="font-medium text-slate-900 tabular-nums">
                                                {formatIdr(
                                                    selectedOrder.deposit_idr,
                                                )}
                                            </dd>
                                        </div>
                                        <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-sm">
                                            <dt className="font-semibold text-slate-900">
                                                Total Dibayar (IDR)
                                            </dt>
                                            <dd className="font-display font-semibold text-sky-700 tabular-nums">
                                                {formatIdr(
                                                    selectedOrder.total_idr,
                                                )}
                                            </dd>
                                        </div>
                                    </dl>

                                    <div className="mt-3 grid grid-cols-1 gap-2 border-t border-slate-100 pt-3 text-xs sm:grid-cols-2">
                                        <div>
                                            <span className="text-slate-500">
                                                ID Referensi Transaksi:
                                            </span>
                                            <p className="mt-0.5 font-mono text-[11px] break-all text-slate-800">
                                                {selectedOrder.midtrans_transaction_id ??
                                                    '-'}
                                            </p>
                                        </div>
                                        <div>
                                            <span className="text-slate-500">
                                                Waktu Terbayar:
                                            </span>
                                            <p className="mt-0.5 font-medium text-slate-800 tabular-nums">
                                                {formatDateTime(
                                                    selectedOrder.paid_at,
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Fulfillment Code */}
                                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                            {selectedOrder.product_type ===
                                            'esim'
                                                ? 'Kode Aktivasi eSIM (LPA)'
                                                : selectedOrder.product_type ===
                                                    'javasim'
                                                  ? 'Kode Booking / Resi JavaSIM'
                                                  : 'Kode Booking / Resi Logistik'}
                                        </p>
                                        {selectedOrder.fulfillment_code && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    handleCopyFulfillmentCode(
                                                        selectedOrder.fulfillment_code!,
                                                    )
                                                }
                                                className="h-7 rounded-lg border-slate-200 bg-white px-2.5 text-xs text-slate-700 hover:border-sky-300 hover:text-sky-700"
                                            >
                                                {copiedCode ? (
                                                    <>
                                                        <Check
                                                            className="h-3.5 w-3.5 text-emerald-600"
                                                            aria-hidden="true"
                                                        />
                                                        <span>Tersalin</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Copy
                                                            className="h-3.5 w-3.5"
                                                            aria-hidden="true"
                                                        />
                                                        <span>Salin</span>
                                                    </>
                                                )}
                                            </Button>
                                        )}
                                    </div>
                                    {selectedOrder.fulfillment_code ? (
                                        <p className="mt-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs break-all text-slate-900">
                                            {selectedOrder.fulfillment_code}
                                        </p>
                                    ) : (
                                        <p className="mt-1.5 text-xs text-slate-500">
                                            Belum menerima kode fulfillment dari
                                            sistem fulfillment.
                                        </p>
                                    )}
                                </div>

                                {/* Cross-Navigation to Automation Logs */}
                                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
                                    <div className="flex items-center gap-2.5">
                                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700">
                                            <Activity
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <div>
                                            <p className="text-xs font-semibold text-slate-900">
                                                Audit Trail Webhook
                                            </p>
                                            <p className="text-[11px] text-slate-500">
                                                Inspeksi payload DOKU &
                                                otomatisasi n8n untuk pesanan
                                                ini.
                                            </p>
                                        </div>
                                    </div>
                                    <Link
                                        href={automationLogsIndex.url({
                                            query: {
                                                q: selectedOrder.order_code,
                                            },
                                        })}
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 tabular-nums transition-colors hover:border-sky-300 hover:bg-sky-100"
                                    >
                                        <span>
                                            Lihat{' '}
                                            {
                                                selectedOrder.automation_logs_count
                                            }{' '}
                                            Log Webhook
                                        </span>
                                        <ArrowRight
                                            className="h-3.5 w-3.5"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </div>
                            </div>

                            <DialogFooter className="mt-2 flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                                <a
                                    href={storefrontOrderShow.url(
                                        selectedOrder.order_code,
                                    )}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-700 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700"
                                >
                                    <ExternalLink
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                    />
                                    <span>Buka Halaman Tracking</span>
                                </a>

                                <div className="flex items-center justify-end gap-2">
                                    {selectedOrder.payment_status ===
                                        'PAID' && (
                                        <Button
                                            type="button"
                                            onClick={() =>
                                                handleRetryN8n(selectedOrder)
                                            }
                                            disabled={
                                                retryingOrderId ===
                                                selectedOrder.id
                                            }
                                            className="h-9 rounded-xl bg-sky-700 px-4 text-xs font-medium text-white shadow-xs hover:bg-sky-600 disabled:opacity-60"
                                        >
                                            {retryingOrderId ===
                                            selectedOrder.id ? (
                                                <>
                                                    <Loader2
                                                        className="h-3.5 w-3.5 animate-spin"
                                                        aria-hidden="true"
                                                    />
                                                    <span>
                                                        Memproses ulang...
                                                    </span>
                                                </>
                                            ) : (
                                                <>
                                                    <RefreshCw
                                                        className="h-3.5 w-3.5"
                                                        aria-hidden="true"
                                                    />
                                                    <span>
                                                        Proses Ulang Fulfillment
                                                    </span>
                                                </>
                                            )}
                                        </Button>
                                    )}
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setSelectedOrderId(null)}
                                        className="h-9 rounded-xl border-slate-200 px-3.5 text-xs"
                                    >
                                        Tutup
                                    </Button>
                                </div>
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}

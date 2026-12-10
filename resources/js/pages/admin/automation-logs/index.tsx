import { Head, usePoll } from '@inertiajs/react';
import {
    Activity,
    AlertCircle,
    ArrowDownLeft,
    ArrowUpRight,
    Check,
    CheckCircle2,
    Code2,
    Copy,
    RotateCcw,
    Search,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { LiveSyncIndicator } from '@/components/admin/live-sync-indicator';
import { TablePagination } from '@/components/admin/table-pagination';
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
import type {
    AdminAutomationLogItem,
    AdminAutomationLogsIndexProps,
    AutomationLogDirection,
    AutomationLogStatus,
} from '@/types/admin';

type DirectionFilter = 'ALL' | AutomationLogDirection;
type StatusFilter = 'ALL' | AutomationLogStatus;

const DIRECTION_OPTIONS: ReadonlyArray<{
    value: DirectionFilter;
    label: string;
}> = [
    { value: 'ALL', label: 'Semua Arah' },
    { value: 'inbound_doku', label: 'Inbound DOKU' },
    { value: 'outbound_n8n', label: 'Outbound n8n' },
    { value: 'inbound_callback', label: 'Inbound Callback' },
    { value: 'inbound_midtrans', label: 'Inbound Midtrans' },
];

const STATUS_OPTIONS: ReadonlyArray<{ value: StatusFilter; label: string }> = [
    { value: 'ALL', label: 'Semua Status' },
    { value: 'success', label: 'Success' },
    { value: 'failed', label: 'Failed' },
];

const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
});

function formatLogDateTime(iso: string | null): string {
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

function DirectionBadge({ direction }: { direction: string }) {
    if (direction === 'outbound_n8n') {
        return (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
                <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>Outbound n8n</span>
            </span>
        );
    }

    if (direction === 'inbound_callback') {
        return (
            <span className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-2.5 py-0.5 text-[11px] font-medium text-teal-800">
                <ArrowDownLeft
                    className="h-3 w-3 shrink-0"
                    aria-hidden="true"
                />
                <span>Inbound Callback</span>
            </span>
        );
    }

    if (direction === 'inbound_doku') {
        return (
            <span className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-medium text-sky-800">
                <ArrowDownLeft
                    className="h-3 w-3 shrink-0"
                    aria-hidden="true"
                />
                <span>Inbound DOKU</span>
            </span>
        );
    }

    if (direction === 'inbound_midtrans') {
        return (
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                <ArrowDownLeft
                    className="h-3 w-3 shrink-0"
                    aria-hidden="true"
                />
                <span>Inbound Midtrans</span>
            </span>
        );
    }

    return (
        <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
            {direction}
        </span>
    );
}

function LogStatusBadge({ status }: { status: string }) {
    if (status === 'success') {
        return (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium tracking-wide text-emerald-700 uppercase">
                <CheckCircle2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>success</span>
            </span>
        );
    }

    return (
        <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-medium tracking-wide text-rose-700 uppercase">
            <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{status}</span>
        </span>
    );
}

function HttpStatusBadge({ status }: { status: number | null }) {
    if (status === null) {
        return (
            <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-medium text-slate-500 tabular-nums">
                —
            </span>
        );
    }

    const isSuccess = status >= 200 && status <= 299;
    const isError = status >= 400;

    return (
        <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-xs font-medium tabular-nums ${
                isSuccess
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : isError
                      ? 'border-rose-200 bg-rose-50 text-rose-700'
                      : 'border-amber-200 bg-amber-50 text-amber-700'
            }`}
        >
            {status}
        </span>
    );
}

export default function AdminAutomationLogsIndex({
    logs,
    metrics,
}: AdminAutomationLogsIndexProps) {
    usePoll(10000);

    const [directionFilter, setDirectionFilter] =
        useState<DirectionFilter>('ALL');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
    const [searchQuery, setSearchQuery] = useState<string>(
        getInitialSearchQuery,
    );
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [inspectingLog, setInspectingLog] =
        useState<AdminAutomationLogItem | null>(null);
    const [copiedJson, setCopiedJson] = useState(false);

    const copyJsonTimeoutRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (copyJsonTimeoutRef.current !== null) {
                window.clearTimeout(copyJsonTimeoutRef.current);
            }
        };
    }, []);

    const hasActiveFilters =
        directionFilter !== 'ALL' ||
        statusFilter !== 'ALL' ||
        searchQuery.trim() !== '';

    const filteredLogs = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return logs.filter((log) => {
            if (
                directionFilter !== 'ALL' &&
                log.direction !== directionFilter
            ) {
                return false;
            }

            if (statusFilter !== 'ALL' && log.status !== statusFilter) {
                return false;
            }

            if (query === '') {
                return true;
            }

            return (
                (log.order_code ?? '').toLowerCase().includes(query) ||
                log.endpoint.toLowerCase().includes(query) ||
                log.direction.toLowerCase().includes(query)
            );
        });
    }, [logs, directionFilter, statusFilter, searchQuery]);

    const totalPages = Math.max(1, Math.ceil(filteredLogs.length / pageSize));
    const safeCurrentPage = Math.min(currentPage, totalPages);

    const paginatedLogs = useMemo(
        () =>
            filteredLogs.slice(
                (safeCurrentPage - 1) * pageSize,
                safeCurrentPage * pageSize,
            ),
        [filteredLogs, safeCurrentPage, pageSize],
    );

    const handleSearchChange = (value: string) => {
        setSearchQuery(value);
        setCurrentPage(1);
    };

    const handleDirectionFilterChange = (filter: DirectionFilter) => {
        setDirectionFilter(filter);
        setCurrentPage(1);
    };

    const handleStatusFilterChange = (filter: StatusFilter) => {
        setStatusFilter(filter);
        setCurrentPage(1);
    };

    const handlePageSizeChange = (size: number) => {
        setPageSize(size);
        setCurrentPage(1);
    };

    const handleResetFilters = () => {
        setDirectionFilter('ALL');
        setStatusFilter('ALL');
        setSearchQuery('');
        setCurrentPage(1);
    };

    const handleOpenInspector = (log: AdminAutomationLogItem) => {
        setCopiedJson(false);
        setInspectingLog(log);
    };

    const formattedPayload = useMemo(() => {
        if (!inspectingLog) {
            return '';
        }

        return JSON.stringify(inspectingLog.payload, null, 2);
    }, [inspectingLog]);

    const handleCopyJson = async () => {
        if (!formattedPayload) {
            return;
        }

        const copied = await copyTextToClipboard(formattedPayload);

        if (!copied) {
            setCopiedJson(false);

            return;
        }

        setCopiedJson(true);
        if (copyJsonTimeoutRef.current !== null) {
            window.clearTimeout(copyJsonTimeoutRef.current);
        }
        copyJsonTimeoutRef.current = window.setTimeout(() => {
            setCopiedJson(false);
        }, 2000);
    };

    const summaryCards = [
        {
            label: 'Total Log Otomatisasi',
            value: metrics.total.toLocaleString('id-ID'),
            helper: 'Menampilkan hingga 100 log terbaru',
            icon: Activity,
            iconClass: 'border-sky-200/80 bg-sky-50 text-sky-700',
            topAccent: 'border-t-sky-600',
            valueClass: 'text-slate-900',
        },
        {
            label: 'Webhook Sukses',
            value: metrics.success_count.toLocaleString('id-ID'),
            helper: 'Terverifikasi & terkirim normal',
            icon: CheckCircle2,
            iconClass: 'border-emerald-200/80 bg-emerald-50 text-emerald-700',
            topAccent: 'border-t-emerald-500',
            valueClass: 'text-emerald-700',
        },
        {
            label: 'Webhook Gagal',
            value: metrics.failed_count.toLocaleString('id-ID'),
            helper: 'Perlu pemeriksaan payload / endpoint',
            icon: AlertCircle,
            iconClass: 'border-rose-200/80 bg-rose-50 text-rose-700',
            topAccent: 'border-t-rose-500',
            valueClass:
                metrics.failed_count > 0 ? 'text-rose-700' : 'text-slate-900',
        },
    ];

    return (
        <AdminLayout
            title="Log Otomatisasi n8n"
            subtitle="Audit trail webhook outbound ke n8n, callback inbound, dan notifikasi DOKU Checkout."
            actions={<LiveSyncIndicator />}
        >
            <Head title="Log Otomatisasi — Admin CMS" />

            {/* 3 Summary Metric Cards */}
            <section
                aria-label="Ringkasan log otomatisasi"
                className="grid grid-cols-1 gap-4 sm:grid-cols-3"
            >
                {summaryCards.map((card) => {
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
                                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${card.iconClass}`}
                                >
                                    <Icon
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                </span>
                            </div>
                            <p
                                className={`mt-3 font-display text-2xl font-semibold tracking-tight tabular-nums ${card.valueClass}`}
                            >
                                {card.value}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                                {card.helper}
                            </p>
                        </div>
                    );
                })}
            </section>

            {/* Unified Table Card: Command Header + Audit Trail Table */}
            <section
                aria-label="Tabel audit trail otomatisasi"
                className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
                {/* Unified Command Header */}
                <div className="border-b border-slate-200 px-4 py-3">
                    <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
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
                                placeholder="Cari kode pesanan atau endpoint..."
                                aria-label="Cari log otomatisasi"
                                className="h-8 rounded-lg border-slate-200 pl-8 text-xs"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <select
                                value={directionFilter}
                                onChange={(e) =>
                                    handleDirectionFilterChange(
                                        e.target.value as DirectionFilter,
                                    )
                                }
                                aria-label="Filter arah webhook"
                                className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none"
                            >
                                {DIRECTION_OPTIONS.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={statusFilter}
                                onChange={(e) =>
                                    handleStatusFilterChange(
                                        e.target.value as StatusFilter,
                                    )
                                }
                                aria-label="Filter status log"
                                className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 focus:outline-none"
                            >
                                {STATUS_OPTIONS.map((option) => (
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

                {/* Audit Trail Table / Empty State */}
                {filteredLogs.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-400">
                            <Activity className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <h2 className="mt-4 font-display text-sm font-semibold text-slate-900">
                            {logs.length === 0
                                ? 'Belum ada aktivitas webhook tercatat'
                                : 'Tidak ada log yang cocok dengan filter'}
                        </h2>
                        <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                            {logs.length === 0
                                ? 'Setiap notifikasi DOKU Checkout, pengiriman outbound ke n8n, dan callback inbound akan dicatat otomatis di sini beserta payload JSONB lengkap.'
                                : 'Ubah filter arah webhook, status, atau kata kunci pencarian untuk melihat log lainnya.'}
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
                        <table className="w-full min-w-[920px] text-left text-[13px]">
                            <thead className="border-b border-slate-200 bg-slate-50/80">
                                <tr>
                                    <th className="px-4 py-2.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Waktu
                                    </th>
                                    <th className="px-4 py-2.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Arah
                                    </th>
                                    <th className="px-4 py-2.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Kode Pesanan
                                    </th>
                                    <th className="px-4 py-2.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Endpoint
                                    </th>
                                    <th className="px-4 py-2.5 text-center text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        HTTP
                                    </th>
                                    <th className="px-4 py-2.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Status
                                    </th>
                                    <th className="px-4 py-2.5 text-right text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Payload
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {paginatedLogs.map((log) => {
                                    const leftAccentClass =
                                        log.status === 'success'
                                            ? 'border-l-2 border-l-emerald-500'
                                            : log.status === 'failed'
                                              ? 'border-l-2 border-l-rose-500'
                                              : 'border-l-2 border-l-slate-300';

                                    return (
                                        <tr
                                            key={log.id}
                                            className={`transition-colors ${
                                                log.status === 'failed'
                                                    ? 'hover:bg-rose-50/30'
                                                    : 'hover:bg-sky-50/40'
                                            }`}
                                        >
                                            <td
                                                className={`${leftAccentClass} px-4 py-2.5 align-middle text-[11px] leading-tight whitespace-nowrap text-slate-500 tabular-nums`}
                                            >
                                                {formatLogDateTime(
                                                    log.created_at,
                                                )}
                                            </td>
                                            <td className="px-4 py-2.5 align-middle whitespace-nowrap">
                                                <DirectionBadge
                                                    direction={log.direction}
                                                />
                                            </td>
                                            <td className="px-4 py-2.5 align-middle font-mono text-xs leading-snug font-semibold text-slate-900 tabular-nums">
                                                {log.order_code ?? '-'}
                                            </td>
                                            <td className="px-4 py-2.5 align-middle">
                                                <p
                                                    title={log.endpoint}
                                                    className="max-w-[260px] truncate font-mono text-xs leading-snug text-slate-700"
                                                >
                                                    {log.endpoint}
                                                </p>
                                                {log.error_message && (
                                                    <p className="mt-0.5 max-w-[260px] truncate text-[11px] leading-tight text-rose-600">
                                                        {log.error_message}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="px-4 py-2.5 text-center align-middle">
                                                <HttpStatusBadge
                                                    status={log.response_status}
                                                />
                                            </td>
                                            <td className="px-4 py-2.5 align-middle whitespace-nowrap">
                                                <LogStatusBadge
                                                    status={log.status}
                                                />
                                            </td>
                                            <td className="px-4 py-2.5 text-right align-middle">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() =>
                                                        handleOpenInspector(log)
                                                    }
                                                    className="h-7 rounded-lg border-slate-200 px-2.5 text-xs font-medium text-slate-700 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700"
                                                >
                                                    <Code2
                                                        className="h-3.5 w-3.5"
                                                        aria-hidden="true"
                                                    />
                                                    <span>Inspect Payload</span>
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
                    totalItems={filteredLogs.length}
                    pageSize={pageSize}
                    onPageChange={setCurrentPage}
                    onPageSizeChange={handlePageSizeChange}
                    itemLabel="log"
                />
            </section>

            {/* JSONB Payload Inspector Modal */}
            <Dialog
                open={inspectingLog !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setInspectingLog(null);
                        setCopiedJson(false);
                    }
                }}
            >
                <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl border-slate-200 bg-white sm:max-w-2xl">
                    {inspectingLog && (
                        <>
                            <DialogHeader className="border-b border-slate-100 pb-4">
                                <div className="flex flex-wrap items-center gap-2">
                                    <DirectionBadge
                                        direction={inspectingLog.direction}
                                    />
                                    <LogStatusBadge
                                        status={inspectingLog.status}
                                    />
                                    <HttpStatusBadge
                                        status={inspectingLog.response_status}
                                    />
                                </div>
                                <DialogTitle className="mt-2 font-display text-lg font-semibold text-slate-900">
                                    JSONB Payload Inspector
                                </DialogTitle>
                                <DialogDescription className="text-xs text-slate-500 tabular-nums">
                                    Log #{inspectingLog.id} · Order:{' '}
                                    <span className="font-mono font-medium text-slate-700">
                                        {inspectingLog.order_code ?? '-'}
                                    </span>{' '}
                                    ·{' '}
                                    {formatLogDateTime(
                                        inspectingLog.created_at,
                                    )}
                                </DialogDescription>
                            </DialogHeader>

                            <div className="space-y-4 py-2">
                                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                                    <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Endpoint
                                    </p>
                                    <p className="mt-1 font-mono text-xs break-all text-slate-800">
                                        {inspectingLog.endpoint}
                                    </p>
                                </div>

                                <div>
                                    <div className="mb-2 flex items-center justify-between gap-2">
                                        <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                            JSONB Payload
                                        </p>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={handleCopyJson}
                                            className="h-7 rounded-lg border-slate-200 bg-white px-2.5 text-xs text-slate-700 hover:border-sky-300 hover:text-sky-700"
                                        >
                                            {copiedJson ? (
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
                                                    <span>Salin JSON</span>
                                                </>
                                            )}
                                        </Button>
                                    </div>

                                    <pre className="max-h-80 overflow-x-auto overflow-y-auto rounded-xl bg-slate-900 p-4 font-mono text-xs leading-relaxed text-sky-100">
                                        {formattedPayload}
                                    </pre>
                                </div>

                                {inspectingLog.error_message && (
                                    <div
                                        role="alert"
                                        className="rounded-xl border border-rose-200 bg-rose-50 p-3.5"
                                    >
                                        <p className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-rose-700 uppercase">
                                            <AlertCircle
                                                className="h-3.5 w-3.5"
                                                aria-hidden="true"
                                            />
                                            <span>Error Message</span>
                                        </p>
                                        <p className="mt-1.5 font-mono text-xs break-words text-rose-800">
                                            {inspectingLog.error_message}
                                        </p>
                                    </div>
                                )}

                                {inspectingLog.response_body && (
                                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                                        <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                            Response Body
                                        </p>
                                        <pre className="mt-1.5 max-h-40 overflow-x-auto overflow-y-auto font-mono text-xs whitespace-pre-wrap text-slate-700">
                                            {inspectingLog.response_body}
                                        </pre>
                                    </div>
                                )}
                            </div>

                            <DialogFooter className="border-t border-slate-100 pt-4">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setInspectingLog(null)}
                                    className="h-9 rounded-xl border-slate-200 px-4 text-xs"
                                >
                                    Tutup
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}

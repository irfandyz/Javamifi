import { Head, Link } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    Building2,
    Check,
    CheckCircle2,
    Clock,
    Copy,
    Cpu,
    CreditCard,
    ExternalLink,
    Landmark,
    Loader2,
    PackageSearch,
    QrCode,
    RefreshCw,
    ShieldCheck,
    Smartphone,
    Truck,
    Wallet,
    Wifi,
    Zap,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { StatusBadge } from '@/components/storefront/status-badge';
import GuestLayout from '@/layouts/guest-layout';
import { cn } from '@/lib/utils';
import { home } from '@/routes';
import { status as orderStatusApi } from '@/routes/api/v1/orders';
import { track as trackRoute } from '@/routes/storefront';
import {
    formatIdr,
    formatIndonesianDate,
    getDeliveryMethodLabel,
    getPaymentMethodLabel,
    type ApiResponse,
    type OrderStatusPageProps,
    type OrderStatusPayload,
} from '@/types/storefront';

const POLL_INTERVAL_MS = 4000;

const paymentExpiryFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
});

function formatPaymentExpiry(expiredAt: string | null): string | null {
    if (!expiredAt) {
        return null;
    }

    const trimmed = expiredAt.trim();

    if (/^\d{14}$/.test(trimmed)) {
        const year = Number(trimmed.slice(0, 4));
        const month = Number(trimmed.slice(4, 6)) - 1;
        const day = Number(trimmed.slice(6, 8));
        const hour = Number(trimmed.slice(8, 10));
        const minute = Number(trimmed.slice(10, 12));
        const second = Number(trimmed.slice(12, 14));
        const parsed = new Date(year, month, day, hour, minute, second);

        if (!Number.isNaN(parsed.getTime())) {
            return `${paymentExpiryFormatter.format(parsed)} WIB`;
        }
    }

    const parsed = new Date(trimmed);

    if (!Number.isNaN(parsed.getTime())) {
        return `${paymentExpiryFormatter.format(parsed)} WIB`;
    }

    return trimmed;
}

function shouldContinuePolling(order: OrderStatusPayload | null): boolean {
    if (!order) {
        return false;
    }

    if (
        order.payment_status === 'EXPIRED' ||
        order.payment_status === 'FAILED'
    ) {
        return false;
    }

    if (
        order.fulfillment_status === 'FULFILLED' ||
        order.fulfillment_status === 'FAILED'
    ) {
        return false;
    }

    return (
        order.payment_status === 'PENDING' ||
        (order.payment_status === 'PAID' &&
            (order.fulfillment_status === 'WAITING' ||
                order.fulfillment_status === 'PROCESSING'))
    );
}

type StepVisualState = 'done' | 'active' | 'pending' | 'failed';

function getStepperStates(order: OrderStatusPayload): {
    step1: StepVisualState;
    step2: StepVisualState;
    step3: StepVisualState;
} {
    if (
        order.payment_status === 'EXPIRED' ||
        order.payment_status === 'FAILED'
    ) {
        return { step1: 'failed', step2: 'pending', step3: 'pending' };
    }

    if (order.payment_status === 'PENDING') {
        return { step1: 'active', step2: 'pending', step3: 'pending' };
    }

    // payment_status === 'PAID'
    if (order.fulfillment_status === 'FAILED') {
        return { step1: 'done', step2: 'failed', step3: 'pending' };
    }

    if (order.fulfillment_status === 'FULFILLED') {
        return { step1: 'done', step2: 'done', step3: 'done' };
    }

    // PAID + WAITING or PROCESSING
    return { step1: 'done', step2: 'active', step3: 'pending' };
}

function StepCircle({
    number,
    state,
}: {
    number: number;
    state: StepVisualState;
}) {
    if (state === 'done') {
        return (
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                <Check className="h-4 w-4" aria-hidden="true" />
            </span>
        );
    }

    if (state === 'failed') {
        return (
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-600 text-white">
                <AlertCircle className="h-4 w-4" aria-hidden="true" />
            </span>
        );
    }

    if (state === 'active') {
        return (
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-sky-700 bg-sky-50 font-mono text-xs font-semibold text-sky-700 tabular-nums">
                {number}
            </span>
        );
    }

    return (
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white font-mono text-xs font-semibold text-slate-400 tabular-nums">
            {number}
        </span>
    );
}

function OrderStatusContent({
    order: initialOrder,
    orderCode,
}: OrderStatusPageProps) {
    const [order, setOrder] = useState<OrderStatusPayload | null>(initialOrder);
    const [pollError, setPollError] = useState<string | null>(null);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [copiedField, setCopiedField] = useState<
        'code' | 'va' | 'amount' | null
    >(null);
    const [qrImageFailed, setQrImageFailed] = useState(false);

    useEffect(() => {
        setOrder(initialOrder);
        setQrImageFailed(false);
    }, [initialOrder]);

    const pendingPaymentUrl =
        order?.payment_status === 'PENDING'
            ? (order.payment_details?.payment_url ?? null)
            : null;

    const isPollingActive = shouldContinuePolling(order);

    const fetchLatestStatus = useCallback(async () => {
        if (!order) {
            return;
        }

        setIsRefreshing(true);

        try {
            const response = await fetch(orderStatusApi.url(order.order_code), {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                },
            });

            if (!response.ok) {
                setPollError('Gagal menyegarkan status, mencoba lagi...');

                return;
            }

            const payload = (await response
                .json()
                .catch(() => null)) as ApiResponse<OrderStatusPayload> | null;

            if (payload?.status === 'success' && payload.data) {
                setOrder(payload.data);
                setPollError(null);
            } else {
                setPollError('Gagal menyegarkan status, mencoba lagi...');
            }
        } catch {
            setPollError('Gagal menyegarkan status, mencoba lagi...');
        } finally {
            setIsRefreshing(false);
        }
    }, [order]);

    useEffect(() => {
        if (!isPollingActive) {
            return;
        }

        const intervalId = window.setInterval(() => {
            void fetchLatestStatus();
        }, POLL_INTERVAL_MS);

        return () => {
            window.clearInterval(intervalId);
        };
    }, [isPollingActive, fetchLatestStatus]);

    const handleCopyText = async (
        value: string,
        field: 'code' | 'va' | 'amount',
    ) => {
        try {
            await navigator.clipboard.writeText(value);
            setCopiedField(field);
            window.setTimeout(() => {
                setCopiedField((current) =>
                    current === field ? null : current,
                );
            }, 2200);
        } catch {
            setCopiedField(null);
        }
    };

    if (!order) {
        return (
            <section className="mx-auto max-w-lg px-4 py-14 sm:px-6 sm:py-20">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs sm:p-8">
                    <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-700">
                        <PackageSearch className="h-6 w-6" aria-hidden="true" />
                    </div>

                    <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">
                        Pesanan Tidak Ditemukan
                    </h1>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        Kami tidak menemukan pesanan dengan kode{' '}
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono font-semibold text-slate-900 tabular-nums">
                            {orderCode}
                        </span>
                        . Pastikan penulisan kode sesuai dengan email konfirmasi
                        Anda.
                    </p>

                    <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                        <Link
                            href={trackRoute()}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-600 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none"
                        >
                            <PackageSearch
                                className="h-4 w-4"
                                aria-hidden="true"
                            />
                            <span>Lacak Kode Lain</span>
                        </Link>

                        <Link
                            href={home()}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-sky-300 hover:text-sky-700 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none"
                        >
                            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                            <span>Kembali ke Katalog</span>
                        </Link>
                    </div>
                </div>
            </section>
        );
    }

    const isEsim = order.product_type === 'esim';
    const isJavasim = order.product_type === 'javasim';
    const isPackageOrder = isEsim || isJavasim;
    const stepper = getStepperStates(order);

    const steps: {
        number: number;
        title: string;
        subtitle: string;
        state: StepVisualState;
    }[] = [
        {
            number: 1,
            title: 'Pembayaran',
            subtitle:
                order.payment_status === 'PAID'
                    ? 'Terverifikasi DOKU Checkout'
                    : order.payment_status === 'PENDING'
                      ? 'Menunggu konfirmasi'
                      : 'Pembayaran gagal/kedaluwarsa',
            state: stepper.step1,
        },
        {
            number: 2,
            title: 'Penyiapan Pesanan',
            subtitle:
                order.fulfillment_status === 'FULFILLED'
                    ? 'Kode & email terkirim'
                    : order.payment_status === 'PAID'
                      ? 'Menyiapkan aktivasi/booking'
                      : 'Menunggu pembayaran',
            state: stepper.step2,
        },
        {
            number: 3,
            title: isEsim ? 'Siap Digunakan' : 'Siap Diambil / Dikirim',
            subtitle:
                order.fulfillment_status === 'FULFILLED'
                    ? isEsim
                        ? 'E-Voucher QR & LPA tersedia'
                        : isJavasim
                          ? 'Kode booking / resi JavaSIM tersedia'
                          : 'Kode booking logistik tersedia'
                    : 'Menunggu proses selesai',
            state: stepper.step3,
        },
    ];

    return (
        <div className="bg-slate-50">
            <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
                {/* Top Navigation & Auto-Polling Indicator */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        href={trackRoute()}
                        className="inline-flex items-center gap-2 rounded-xl text-sm font-medium text-slate-600 transition-colors hover:text-sky-700 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none"
                    >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        <span>Lacak Pesanan Lain</span>
                    </Link>

                    {isPollingActive && (
                        <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-800">
                            <RefreshCw
                                className={cn(
                                    'h-3.5 w-3.5 text-sky-700',
                                    isRefreshing
                                        ? 'animate-spin'
                                        : 'animate-spin [animation-duration:3s]',
                                )}
                                aria-hidden="true"
                            />
                            <span>Memantau status otomatis...</span>
                        </div>
                    )}
                </div>

                {/* Transient Polling Error Notice (non-destructive) */}
                {pollError && (
                    <div
                        role="status"
                        className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800"
                    >
                        <div className="flex items-center gap-2">
                            <AlertCircle
                                className="h-4 w-4 shrink-0 text-amber-700"
                                aria-hidden="true"
                            />
                            <span>{pollError}</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => void fetchLatestStatus()}
                            disabled={isRefreshing}
                            className="inline-flex items-center gap-1 font-semibold text-amber-900 underline-offset-2 hover:underline"
                        >
                            <RefreshCw
                                className={cn(
                                    'h-3.5 w-3.5',
                                    isRefreshing && 'animate-spin',
                                )}
                                aria-hidden="true"
                            />
                            <span>Muat Ulang</span>
                        </button>
                    </div>
                )}

                {/* Header Status Card */}
                <div className="mt-5 rounded-2xl border border-t-2 border-slate-200 border-t-amber-400 bg-white p-6 shadow-xs sm:p-7">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-xs font-semibold tracking-wider text-sky-700 uppercase">
                                Detail Status Pesanan
                            </p>
                            <h1 className="mt-1 font-mono text-xl font-semibold tracking-wider text-slate-900 tabular-nums sm:text-2xl">
                                {order.order_code}
                            </h1>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge
                                status={order.payment_status}
                                label={`Bayar: ${order.payment_status}`}
                            />
                            <StatusBadge
                                status={order.fulfillment_status}
                                label={`Proses: ${order.fulfillment_status}`}
                            />
                        </div>
                    </div>

                    {/* 3-Step Horizontal Stepper */}
                    <ol
                        aria-label="Tahapan pemrosesan pesanan"
                        className="mt-7 grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 md:grid-cols-3 md:gap-6"
                    >
                        {steps.map((step, index) => (
                            <li
                                key={step.number}
                                className="relative flex items-start gap-3.5"
                            >
                                <StepCircle
                                    number={step.number}
                                    state={step.state}
                                />
                                <div className="min-w-0 flex-1">
                                    <p
                                        className={cn(
                                            'text-sm font-semibold',
                                            step.state === 'failed'
                                                ? 'text-rose-700'
                                                : step.state === 'pending'
                                                  ? 'text-slate-500'
                                                  : 'text-slate-900',
                                        )}
                                    >
                                        {step.title}
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        {step.subtitle}
                                    </p>
                                </div>
                                {index < steps.length - 1 && (
                                    <span
                                        aria-hidden="true"
                                        className={cn(
                                            'mt-4 hidden h-0.5 w-8 shrink-0 rounded-full md:block',
                                            step.state === 'done'
                                                ? 'bg-emerald-500'
                                                : 'bg-slate-200',
                                        )}
                                    />
                                )}
                            </li>
                        ))}
                    </ol>
                </div>

                {/* 2-Column Main Content: Order Summary + Conditional Fulfillment */}
                <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
                    {/* Left: Non-Sensitive Order Summary */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7 lg:col-span-5">
                        <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                            Ringkasan Pesanan
                        </h2>

                        <div className="mt-4 flex flex-wrap items-center gap-2">
                            {isEsim ? (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700">
                                    <Smartphone
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                    />
                                    <span>Java eSIM</span>
                                </span>
                            ) : isJavasim ? (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                                    <Cpu
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                    />
                                    <span>JavaSIM</span>
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0C1E35] px-2.5 py-0.5 text-xs font-medium text-white">
                                    <Wifi
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                    />
                                    <span>Pocket WiFi</span>
                                </span>
                            )}
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                                {order.country}
                            </span>
                        </div>

                        <dl className="mt-5 divide-y divide-slate-100 text-sm">
                            <div className="flex items-start justify-between gap-4 py-3">
                                <dt className="text-slate-500">Produk</dt>
                                <dd className="text-right font-semibold text-slate-900">
                                    {order.product_name}
                                </dd>
                            </div>
                            <div className="flex items-start justify-between gap-4 py-3">
                                <dt className="text-slate-500">
                                    {isPackageOrder
                                        ? 'Berangkat & Masa Aktif'
                                        : 'Berangkat & Durasi'}
                                </dt>
                                <dd className="text-right font-medium text-slate-900 tabular-nums">
                                    {formatIndonesianDate(order.departure_date)}
                                    {isPackageOrder ? (
                                        <span className="mt-0.5 block text-xs font-medium text-sky-700">
                                            Masa Aktif {order.duration_days}{' '}
                                            Hari (Paket Beli Putus)
                                        </span>
                                    ) : (
                                        ` (${order.duration_days} Hari)`
                                    )}
                                </dd>
                            </div>
                            <div className="flex items-start justify-between gap-4 py-3">
                                <dt className="text-slate-500">Metode</dt>
                                <dd className="text-right font-medium text-slate-900">
                                    {getDeliveryMethodLabel(
                                        order.delivery_method,
                                    )}
                                </dd>
                            </div>
                            <div className="flex items-start justify-between gap-4 py-3">
                                <dt className="text-slate-500">Subtotal</dt>
                                <dd className="text-right font-medium text-slate-900 tabular-nums">
                                    {formatIdr(order.subtotal_idr)}
                                </dd>
                            </div>
                            {order.product_type === 'pocket_wifi' &&
                                order.deposit_idr > 0 && (
                                    <div className="flex items-start justify-between gap-4 py-3">
                                        <dt className="text-slate-500">
                                            Deposit
                                        </dt>
                                        <dd className="text-right font-medium text-slate-900 tabular-nums">
                                            {`${formatIdr(order.deposit_idr)} (Refundable)`}
                                        </dd>
                                    </div>
                                )}
                            <div className="flex items-baseline justify-between gap-4 pt-4">
                                <dt className="font-semibold text-slate-900">
                                    Total Bayar
                                </dt>
                                <dd className="text-right">
                                    <p className="text-xl font-semibold text-slate-900 tabular-nums">
                                        {formatIdr(order.total_idr)}
                                    </p>
                                </dd>
                            </div>
                        </dl>
                    </div>

                    {/* Right: Conditional Fulfillment Block */}
                    <div className="lg:col-span-7">
                        {order.payment_status === 'EXPIRED' ||
                        order.payment_status === 'FAILED' ? (
                            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 sm:p-7">
                                <div className="flex items-start gap-3.5">
                                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white">
                                        <AlertCircle
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div>
                                        <h2 className="text-lg font-semibold text-rose-950">
                                            {order.payment_status === 'EXPIRED'
                                                ? 'Waktu Pembayaran Telah Berakhir'
                                                : 'Pembayaran Tidak Berhasil'}
                                        </h2>
                                        <p className="mt-1.5 text-sm leading-relaxed text-rose-800">
                                            Transaksi untuk pesanan ini tidak
                                            terselesaikan di DOKU Checkout.
                                            Silakan buat pesanan baru dari
                                            katalog JavaMifi Connect.
                                        </p>
                                        <Link
                                            href={home()}
                                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-600 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        >
                                            <span>Pilih Paket Lagi</span>
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ) : order.payment_status === 'PENDING' ? (
                            <div className="rounded-2xl border border-t-2 border-slate-200 border-t-amber-400 bg-white p-6 shadow-xs sm:p-7">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0C1E35] text-amber-300">
                                            {order.payment_details?.mode ===
                                            'direct_va' ? (
                                                <Landmark
                                                    className="h-5 w-5"
                                                    aria-hidden="true"
                                                />
                                            ) : order.payment_method ===
                                              'CREDIT_CARD' ? (
                                                <CreditCard
                                                    className="h-5 w-5"
                                                    aria-hidden="true"
                                                />
                                            ) : order.payment_method ===
                                              'QRIS' ? (
                                                <QrCode
                                                    className="h-5 w-5"
                                                    aria-hidden="true"
                                                />
                                            ) : (
                                                <Wallet
                                                    className="h-5 w-5"
                                                    aria-hidden="true"
                                                />
                                            )}
                                        </span>
                                        <div>
                                            <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                                                Instruksi Pembayaran
                                            </h2>
                                            <p className="text-xs text-slate-500">
                                                {getPaymentMethodLabel(
                                                    order.payment_method,
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                                        <Clock
                                            className="h-3.5 w-3.5"
                                            aria-hidden="true"
                                        />
                                        <span>Menunggu Pembayaran</span>
                                    </span>
                                </div>

                                {/* Total Amount + Copy */}
                                <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                        <div>
                                            <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                                                Total Pembayaran
                                            </p>
                                            <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                                                {formatIdr(order.total_idr)}
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                void handleCopyText(
                                                    String(order.total_idr),
                                                    'amount',
                                                )
                                            }
                                            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-sky-300 hover:text-sky-700 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        >
                                            {copiedField === 'amount' ? (
                                                <>
                                                    <Check
                                                        className="h-4 w-4 text-emerald-600"
                                                        aria-hidden="true"
                                                    />
                                                    <span>
                                                        Nominal Tersalin
                                                    </span>
                                                </>
                                            ) : (
                                                <>
                                                    <Copy
                                                        className="h-4 w-4"
                                                        aria-hidden="true"
                                                    />
                                                    <span>Salin Nominal</span>
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {/* Mode 1: Direct Virtual Account */}
                                {order.payment_details?.mode === 'direct_va' &&
                                order.payment_details.va_number ? (
                                    <div className="mt-5 space-y-5">
                                        <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 sm:p-5">
                                            <p className="text-xs font-semibold tracking-wide text-sky-800 uppercase">
                                                Nomor Virtual Account
                                            </p>
                                            <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                                <code className="block font-mono text-xl font-bold tracking-wider break-all text-slate-900 tabular-nums sm:text-2xl">
                                                    {
                                                        order.payment_details
                                                            .va_number
                                                    }
                                                </code>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        void handleCopyText(
                                                            order
                                                                .payment_details!
                                                                .va_number!,
                                                            'va',
                                                        )
                                                    }
                                                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-sky-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-sky-600 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none"
                                                >
                                                    {copiedField === 'va' ? (
                                                        <>
                                                            <Check
                                                                className="h-4 w-4"
                                                                aria-hidden="true"
                                                            />
                                                            <span>
                                                                VA Tersalin
                                                            </span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Copy
                                                                className="h-4 w-4"
                                                                aria-hidden="true"
                                                            />
                                                            <span>
                                                                Salin Nomor VA
                                                            </span>
                                                        </>
                                                    )}
                                                </button>
                                            </div>

                                            {order.payment_details
                                                .expired_at && (
                                                <div className="mt-3.5 flex items-center gap-2 border-t border-sky-200/80 pt-3 text-xs text-slate-700">
                                                    <Clock
                                                        className="h-4 w-4 shrink-0 text-amber-600"
                                                        aria-hidden="true"
                                                    />
                                                    <span>
                                                        Batas waktu pembayaran:{' '}
                                                        <strong className="font-semibold text-slate-900 tabular-nums">
                                                            {formatPaymentExpiry(
                                                                order
                                                                    .payment_details
                                                                    .expired_at,
                                                            )}
                                                        </strong>
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        <div>
                                            <h3 className="text-sm font-semibold text-slate-900">
                                                Panduan Transfer Cepat (3
                                                Langkah)
                                            </h3>
                                            <ol className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-600">
                                                <li className="flex items-start gap-2.5">
                                                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-100 font-mono text-[11px] font-semibold text-sky-800 tabular-nums">
                                                        1
                                                    </span>
                                                    <span>
                                                        Buka aplikasi{' '}
                                                        <strong>
                                                            mobile banking,
                                                            internet banking,
                                                            atau ATM
                                                        </strong>{' '}
                                                        sesuai bank Virtual
                                                        Account pilihan Anda.
                                                    </span>
                                                </li>
                                                <li className="flex items-start gap-2.5">
                                                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-100 font-mono text-[11px] font-semibold text-sky-800 tabular-nums">
                                                        2
                                                    </span>
                                                    <span>
                                                        Pilih menu{' '}
                                                        <strong>
                                                            Transfer &gt;
                                                            Virtual Account
                                                        </strong>{' '}
                                                        lalu tempel Nomor VA di
                                                        atas.
                                                    </span>
                                                </li>
                                                <li className="flex items-start gap-2.5">
                                                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-100 font-mono text-[11px] font-semibold text-sky-800 tabular-nums">
                                                        3
                                                    </span>
                                                    <span>
                                                        Pastikan nama tagihan{' '}
                                                        <strong>
                                                            JavaMifi Connect
                                                        </strong>{' '}
                                                        dan nominal sesuai, lalu
                                                        selesaikan pembayaran.
                                                    </span>
                                                </li>
                                            </ol>

                                            {order.payment_details
                                                .how_to_pay_page && (
                                                <a
                                                    href={
                                                        order.payment_details
                                                            .how_to_pay_page
                                                    }
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 underline-offset-2 hover:text-sky-600 hover:underline"
                                                >
                                                    <span>
                                                        Lihat panduan pembayaran
                                                        lengkap dari DOKU
                                                    </span>
                                                    <ExternalLink
                                                        className="h-3.5 w-3.5"
                                                        aria-hidden="true"
                                                    />
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                ) : order.payment_details?.mode ===
                                      'checkout_popup' && pendingPaymentUrl ? (
                                    /* Mode 2: Direct Payment Tab (E-Wallet & Credit Card) */
                                    <div className="mt-5 space-y-3">
                                        <a
                                            href={pendingPaymentUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-600 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none sm:w-auto"
                                        >
                                            <span>
                                                Lanjutkan Pembayaran via{' '}
                                                {getPaymentMethodLabel(
                                                    order.payment_method,
                                                )}
                                            </span>
                                            <ExternalLink
                                                className="h-4 w-4 shrink-0"
                                                aria-hidden="true"
                                            />
                                        </a>

                                        <p className="text-xs leading-relaxed text-slate-600">
                                            Halaman pembayaran dibuka di tab
                                            baru agar proses otorisasi aman.
                                            Setelah selesai membayar, kembali ke
                                            halaman ini—status pesanan akan
                                            diperbarui otomatis.
                                        </p>
                                    </div>
                                ) : (
                                    <p className="mt-5 text-sm leading-relaxed text-slate-600">
                                        Menunggu konfirmasi pembayaran dari
                                        DOKU. Halaman ini akan memperbarui
                                        status secara otomatis begitu pembayaran
                                        Anda terverifikasi.
                                    </p>
                                )}

                                <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600">
                                    <ShieldCheck
                                        className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
                                        aria-hidden="true"
                                    />
                                    <p>
                                        Halaman ini memantau pembayaran secara
                                        otomatis setiap 4 detik. Begitu transfer
                                        terverifikasi, kartu ini akan langsung
                                        berganti menjadi{' '}
                                        {isEsim
                                            ? 'E-Voucher QR & kode aktivasi eSIM Anda.'
                                            : isJavasim
                                              ? 'kode booking / resi JavaSIM Anda.'
                                              : 'kode booking logistik Pocket WiFi Anda.'}
                                    </p>
                                </div>
                            </div>
                        ) : order.fulfillment_status === 'FAILED' ? (
                            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 sm:p-7">
                                <div className="flex items-start gap-3.5">
                                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white">
                                        <AlertCircle
                                            className="h-5 w-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div>
                                        <h2 className="text-lg font-semibold text-rose-950">
                                            Proses Pemenuhan Mengalami Kendala
                                        </h2>
                                        <p className="mt-1.5 text-sm leading-relaxed text-rose-800">
                                            Pembayaran telah diterima, namun
                                            proses penyiapan pesanan mengalami
                                            kendala sementara. Tim kami akan
                                            segera menindaklanjuti.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ) : order.fulfillment_status === 'FULFILLED' &&
                          order.fulfillment_code ? (
                            isEsim ? (
                                /* eSIM E-Voucher Card */
                                <div className="rounded-2xl border border-sky-200 bg-white p-6 shadow-xs sm:p-7">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div className="flex items-center gap-2.5">
                                            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sky-700 text-white">
                                                <Zap
                                                    className="h-5 w-5"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            <div>
                                                <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                                                    E-Voucher Aktivasi Java eSIM
                                                </h2>
                                                <p className="text-xs text-slate-500">
                                                    Siap dipindai atau disalin
                                                    ke perangkat Anda.
                                                </p>
                                            </div>
                                        </div>

                                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                                            <CheckCircle2
                                                className="h-3.5 w-3.5"
                                                aria-hidden="true"
                                            />
                                            <span>Siap Aktivasi</span>
                                        </span>
                                    </div>

                                    {/* LPA Code + Copy Button */}
                                    <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                                        <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                                            Kode Aktivasi LPA
                                        </p>
                                        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                            <code className="block font-mono text-sm font-semibold tracking-wider break-all text-slate-900 tabular-nums">
                                                {order.fulfillment_code}
                                            </code>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    void handleCopyText(
                                                        order.fulfillment_code!,
                                                        'code',
                                                    )
                                                }
                                                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-sky-700 bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-600 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none"
                                            >
                                                {copiedField === 'code' ? (
                                                    <>
                                                        <Check
                                                            className="h-4 w-4"
                                                            aria-hidden="true"
                                                        />
                                                        <span>Tersalin</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Copy
                                                            className="h-4 w-4"
                                                            aria-hidden="true"
                                                        />
                                                        <span>Salin Kode</span>
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>

                                    {/* QR Code + 3-Step Activation Guide */}
                                    <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-12 sm:items-center">
                                        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-4 sm:col-span-5">
                                            {!qrImageFailed ? (
                                                <img
                                                    src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(order.fulfillment_code)}`}
                                                    alt={`QR Code aktivasi eSIM untuk pesanan ${order.order_code}`}
                                                    width={180}
                                                    height={180}
                                                    onError={() =>
                                                        setQrImageFailed(true)
                                                    }
                                                    className="h-44 w-44 rounded-lg border border-slate-100"
                                                />
                                            ) : (
                                                <div className="flex h-44 w-44 flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-center">
                                                    <QrCode
                                                        className="h-8 w-8 text-slate-400"
                                                        aria-hidden="true"
                                                    />
                                                    <p className="mt-2 text-xs text-slate-500">
                                                        QR offline tidak
                                                        termuat. Gunakan tombol
                                                        Salin Kode LPA di atas.
                                                    </p>
                                                </div>
                                            )}
                                            <p className="mt-2.5 text-center text-xs text-slate-500">
                                                Pindai lewat menu eSIM / Seluler
                                            </p>
                                        </div>

                                        <div className="sm:col-span-7">
                                            <h3 className="text-sm font-semibold text-slate-900">
                                                Panduan Aktivasi Cepat (3
                                                Langkah)
                                            </h3>
                                            <ol className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-600">
                                                <li className="flex items-start gap-2.5">
                                                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-100 font-mono text-[11px] font-semibold text-sky-800 tabular-nums">
                                                        1
                                                    </span>
                                                    <span>
                                                        Buka{' '}
                                                        <strong>
                                                            Pengaturan &gt;
                                                            Seluler / SIM &gt;
                                                            Tambah eSIM
                                                        </strong>{' '}
                                                        pada smartphone Anda.
                                                    </span>
                                                </li>
                                                <li className="flex items-start gap-2.5">
                                                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-100 font-mono text-[11px] font-semibold text-sky-800 tabular-nums">
                                                        2
                                                    </span>
                                                    <span>
                                                        Pindai QR Code di
                                                        samping atau masukkan
                                                        kode LPA secara manual.
                                                    </span>
                                                </li>
                                                <li className="flex items-start gap-2.5">
                                                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-100 font-mono text-[11px] font-semibold text-sky-800 tabular-nums">
                                                        3
                                                    </span>
                                                    <span>
                                                        Aktifkan{' '}
                                                        <strong>
                                                            Data Roaming
                                                        </strong>{' '}
                                                        saat mendarat di negara
                                                        tujuan untuk langsung
                                                        terhubung.
                                                    </span>
                                                </li>
                                            </ol>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                /* Physical Logistics Booking Card (Pocket WiFi & JavaSIM) */
                                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div className="flex items-center gap-2.5">
                                            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#0C1E35] text-amber-300">
                                                {order.delivery_method ===
                                                'airport_pickup' ? (
                                                    <Building2
                                                        className="h-5 w-5"
                                                        aria-hidden="true"
                                                    />
                                                ) : (
                                                    <Truck
                                                        className="h-5 w-5"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                            </span>
                                            <div>
                                                <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                                                    {isJavasim
                                                        ? 'Kode Booking / Resi JavaSIM'
                                                        : order.delivery_method ===
                                                            'airport_pickup'
                                                          ? 'Kode Booking Airport Pickup'
                                                          : 'Nomor Resi Pengiriman Kurir'}
                                                </h2>
                                                <p className="text-xs text-slate-500">
                                                    {isJavasim
                                                        ? 'Kartu fisik JavaSIM Anda telah dijadwalkan oleh tim operasional.'
                                                        : 'Unit Pocket WiFi Anda telah dijadwalkan oleh tim operasional.'}
                                                </p>
                                            </div>
                                        </div>

                                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                                            <CheckCircle2
                                                className="h-3.5 w-3.5"
                                                aria-hidden="true"
                                            />
                                            <span>Terkonfirmasi</span>
                                        </span>
                                    </div>

                                    <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                                        <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
                                            {isJavasim
                                                ? 'Kode Booking / Resi JavaSIM'
                                                : order.delivery_method ===
                                                    'airport_pickup'
                                                  ? 'Airport Pickup Code'
                                                  : 'Nomor Resi / AWB'}
                                        </p>
                                        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                            <code className="block font-mono text-lg font-semibold tracking-wider text-slate-900 tabular-nums">
                                                {order.fulfillment_code}
                                            </code>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    void handleCopyText(
                                                        order.fulfillment_code!,
                                                        'code',
                                                    )
                                                }
                                                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-sky-700 bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-600 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none"
                                            >
                                                {copiedField === 'code' ? (
                                                    <>
                                                        <Check
                                                            className="h-4 w-4"
                                                            aria-hidden="true"
                                                        />
                                                        <span>Tersalin</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Copy
                                                            className="h-4 w-4"
                                                            aria-hidden="true"
                                                        />
                                                        <span>Salin Kode</span>
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="mt-5 space-y-3 text-sm leading-relaxed text-slate-700">
                                        <h3 className="font-semibold text-slate-900">
                                            {isJavasim
                                                ? 'Instruksi Pengambilan & Pemasangan JavaSIM'
                                                : 'Instruksi Penerimaan Unit'}
                                        </h3>
                                        {order.delivery_method ===
                                        'airport_pickup' ? (
                                            <p>
                                                Tunjukkan kode booking di atas
                                                kepada petugas di{' '}
                                                <strong>
                                                    Booth JavaMifi Bandara
                                                    Soekarno-Hatta (Buka 24 Jam,
                                                    Terminal 2 &amp; Terminal 3
                                                    Keberangkatan Internasional)
                                                </strong>{' '}
                                                pada tanggal keberangkatan Anda
                                                {isJavasim
                                                    ? ' untuk mengambil kartu fisik JavaSIM.'
                                                    : '.'}
                                            </p>
                                        ) : (
                                            <p>
                                                {isJavasim
                                                    ? 'Kartu fisik JavaSIM Anda akan '
                                                    : 'Unit modem Pocket WiFi Anda akan '}
                                                dikirimkan oleh kurir logistik
                                                JavaMifi pada{' '}
                                                <strong>
                                                    H-1 sebelum tanggal
                                                    keberangkatan
                                                </strong>{' '}
                                                ke alamat pengiriman yang Anda
                                                daftarkan saat checkout.
                                            </p>
                                        )}
                                    </div>

                                    {isJavasim ? (
                                        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50 p-4 text-xs leading-relaxed text-sky-900">
                                            <Cpu
                                                className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
                                                aria-hidden="true"
                                            />
                                            <p>
                                                <strong>
                                                    Kartu Prabayar Beli Putus:
                                                </strong>{' '}
                                                Pasang kartu JavaSIM langsung ke
                                                slot SIM ponsel Anda saat tiba
                                                di negara tujuan dan aktifkan
                                                Data Roaming. Kartu tidak perlu
                                                dikembalikan setelah perjalanan
                                                selesai.
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-900">
                                            <ShieldCheck
                                                className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                                                aria-hidden="true"
                                            />
                                            <p>
                                                <strong>
                                                    Pengembalian Deposit Rp
                                                    500.000:
                                                </strong>{' '}
                                                Kembalikan unit modem beserta
                                                kelengkapannya melalui Booth
                                                Bandara atau kurir mitra setelah
                                                kembali ke Indonesia untuk
                                                pengembalian penuh deposit Anda.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )
                        ) : (
                            /* PAID + WAITING / PROCESSING */
                            <div className="rounded-2xl border border-sky-200 bg-sky-50 p-6 sm:p-7">
                                <div className="flex items-start gap-3.5">
                                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-700 text-white">
                                        <Loader2
                                            className="h-5 w-5 animate-spin"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div>
                                        <h2 className="text-lg font-semibold text-sky-950">
                                            Menyiapkan Kode{' '}
                                            {isEsim
                                                ? 'Aktivasi eSIM'
                                                : isJavasim
                                                  ? 'Booking / Resi JavaSIM'
                                                  : 'Booking Logistik'}
                                        </h2>
                                        <p className="mt-1.5 text-sm leading-relaxed text-sky-900">
                                            Pembayaran diterima! Pesanan Anda
                                            sedang diproses untuk menyiapkan
                                            kode aktivasi / booking Anda.
                                            Halaman ini akan otomatis
                                            menampilkan kode segera setelah
                                            selesai.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
}

export default function StorefrontOrderStatus(props: OrderStatusPageProps) {
    return (
        <GuestLayout>
            <Head title={`Status Pesanan ${props.orderCode}`} />
            <OrderStatusContent {...props} />
        </GuestLayout>
    );
}

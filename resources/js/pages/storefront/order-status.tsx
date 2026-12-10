import { Head, Link } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    Check,
    CheckCircle2,
    Clock,
    Copy,
    Cpu,
    CreditCard,
    ExternalLink,
    Landmark,
    Loader2,
    Lock,
    MailCheck,
    PackageSearch,
    QrCode,
    RefreshCw,
    ShieldCheck,
    Smartphone,
    Wallet,
    Wifi,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Reveal } from '@/components/storefront/reveal';
import GuestLayout from '@/layouts/guest-layout';
import { copyTextToClipboard } from '@/lib/clipboard';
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

declare global {
    interface Window {
        loadJokulCheckout?: (paymentUrl: string) => void;
    }
}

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
    dokuCheckoutScriptUrl,
}: OrderStatusPageProps) {
    const [order, setOrder] = useState<OrderStatusPayload | null>(initialOrder);
    const [pollError, setPollError] = useState<string | null>(null);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isDokuScriptLoading, setIsDokuScriptLoading] = useState(false);
    const [copiedField, setCopiedField] = useState<'va' | 'amount' | null>(
        null,
    );
    const copyTimeoutRef = useRef<number | null>(null);

    useEffect(() => {
        return () => {
            if (copyTimeoutRef.current !== null) {
                window.clearTimeout(copyTimeoutRef.current);
            }
        };
    }, []);

    useEffect(() => {
        setOrder(initialOrder);
    }, [initialOrder]);

    const pendingPaymentUrl =
        order?.payment_status === 'PENDING'
            ? (order.payment_details?.payment_url ?? null)
            : null;
    const isCheckoutPopupPending =
        order?.payment_status === 'PENDING' &&
        order.payment_details?.mode === 'checkout_popup' &&
        Boolean(pendingPaymentUrl);

    useEffect(() => {
        if (!isCheckoutPopupPending || !dokuCheckoutScriptUrl) {
            return;
        }

        if (typeof window.loadJokulCheckout === 'function') {
            setIsDokuScriptLoading(false);

            return;
        }

        const existingScript = document.querySelector<HTMLScriptElement>(
            `script[src="${dokuCheckoutScriptUrl}"]`,
        );

        const handleLoad = () => {
            setIsDokuScriptLoading(false);
        };

        const handleError = () => {
            setIsDokuScriptLoading(false);
        };

        if (existingScript) {
            setIsDokuScriptLoading(true);
            existingScript.addEventListener('load', handleLoad);
            existingScript.addEventListener('error', handleError);

            return () => {
                existingScript.removeEventListener('load', handleLoad);
                existingScript.removeEventListener('error', handleError);
            };
        }

        setIsDokuScriptLoading(true);
        const script = document.createElement('script');
        script.src = dokuCheckoutScriptUrl;
        script.async = true;
        script.addEventListener('load', handleLoad);
        script.addEventListener('error', handleError);
        document.head.appendChild(script);

        return () => {
            script.removeEventListener('load', handleLoad);
            script.removeEventListener('error', handleError);
        };
    }, [isCheckoutPopupPending, dokuCheckoutScriptUrl]);

    const handleOpenDokuCheckout = () => {
        if (!pendingPaymentUrl) {
            return;
        }

        if (typeof window.loadJokulCheckout === 'function') {
            window.loadJokulCheckout(pendingPaymentUrl);

            return;
        }

        window.open(pendingPaymentUrl, '_blank', 'noopener,noreferrer');
    };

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

    const handleCopyText = async (value: string, field: 'va' | 'amount') => {
        const copied = await copyTextToClipboard(value);

        if (!copied) {
            setCopiedField(null);

            return;
        }

        setCopiedField(field);
        if (copyTimeoutRef.current !== null) {
            window.clearTimeout(copyTimeoutRef.current);
        }
        copyTimeoutRef.current = window.setTimeout(() => {
            setCopiedField((current) => (current === field ? null : current));
        }, 2200);
    };

    if (!order) {
        return (
            <section className="mx-auto max-w-lg px-4 py-14 sm:px-6 sm:py-20">
                <Reveal variant="scale" delayMs={0}>
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs sm:p-8">
                        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-700">
                            <PackageSearch
                                className="h-6 w-6"
                                aria-hidden="true"
                            />
                        </div>

                        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">
                            Pesanan Tidak Ditemukan
                        </h1>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                            Kami tidak menemukan pesanan dengan kode{' '}
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono font-semibold text-slate-900 tabular-nums">
                                {orderCode}
                            </span>
                            . Pastikan penulisan kode sesuai dengan email
                            konfirmasi Anda.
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
                                <ArrowLeft
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                                <span>Kembali ke Katalog</span>
                            </Link>
                        </div>
                    </div>
                </Reveal>
            </section>
        );
    }

    const isEsim = order.product_type === 'esim';
    const isJavasim = order.product_type === 'javasim';
    const isPackageOrder = isEsim || isJavasim;
    const normalizedPaymentMethod =
        order.payment_method?.toUpperCase().trim() ?? '';
    const isQrisPayment = normalizedPaymentMethod === 'QRIS';
    const isEwalletPayment = normalizedPaymentMethod.startsWith('EMONEY_');
    const paymentMethodLabel = getPaymentMethodLabel(order.payment_method);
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
            title: isEsim ? 'E-Voucher Terkirim' : 'Kode Booking Terkirim',
            subtitle:
                order.fulfillment_status === 'FULFILLED'
                    ? isEsim
                        ? 'QR & kode LPA terkirim ke email'
                        : isJavasim
                          ? 'Kode booking / resi JavaSIM terkirim ke email'
                          : 'Kode booking Pocket WiFi terkirim ke email'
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
                <Reveal variant="up" delayMs={0}>
                    <div className="mt-5 rounded-2xl border border-t-2 border-slate-200 border-t-amber-400 bg-white p-6 shadow-xs sm:p-7">
                        <div>
                            <p className="text-xs font-semibold tracking-wider text-sky-700 uppercase">
                                Detail Status Pesanan
                            </p>
                            <h1 className="mt-1 font-mono text-xl font-semibold tracking-wider text-slate-900 tabular-nums sm:text-2xl">
                                {order.order_code}
                            </h1>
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
                </Reveal>

                {/* 2-Column Main Content: Order Summary + Conditional Fulfillment */}
                <Reveal variant="up" delayMs={90}>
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
                                        {formatIndonesianDate(
                                            order.departure_date,
                                        )}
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
                                                {order.payment_status ===
                                                'EXPIRED'
                                                    ? 'Waktu Pembayaran Telah Berakhir'
                                                    : 'Pembayaran Tidak Berhasil'}
                                            </h2>
                                            <p className="mt-1.5 text-sm leading-relaxed text-rose-800">
                                                Transaksi untuk pesanan ini
                                                tidak terselesaikan di DOKU
                                                Checkout. Silakan buat pesanan
                                                baru dari katalog JavaMifi
                                                Connect.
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
                                                ) : isQrisPayment ? (
                                                    <QrCode
                                                        className="h-5 w-5"
                                                        aria-hidden="true"
                                                    />
                                                ) : normalizedPaymentMethod ===
                                                  'CREDIT_CARD' ? (
                                                    <CreditCard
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
                                                    {isEwalletPayment
                                                        ? `Bayar dengan ${paymentMethodLabel}`
                                                        : isQrisPayment
                                                          ? 'Bayar dengan QRIS'
                                                          : 'Instruksi Pembayaran'}
                                                </h2>
                                                <p className="text-xs text-slate-500">
                                                    {paymentMethodLabel}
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
                                                        <span>
                                                            Salin Nominal
                                                        </span>
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Mode 1: Direct Virtual Account */}
                                    {order.payment_details?.mode ===
                                        'direct_va' &&
                                    order.payment_details.va_number ? (
                                        <div className="mt-5 space-y-5">
                                            <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 sm:p-5">
                                                <p className="text-xs font-semibold tracking-wide text-sky-800 uppercase">
                                                    Nomor Virtual Account
                                                </p>
                                                <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                                    <code className="block font-mono text-xl font-bold tracking-wider break-all text-slate-900 tabular-nums sm:text-2xl">
                                                        {
                                                            order
                                                                .payment_details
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
                                                        {copiedField ===
                                                        'va' ? (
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
                                                                    Salin Nomor
                                                                    VA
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
                                                            Batas waktu
                                                            pembayaran:{' '}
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
                                                                internet
                                                                banking, atau
                                                                ATM
                                                            </strong>{' '}
                                                            sesuai bank Virtual
                                                            Account pilihan
                                                            Anda.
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
                                                            lalu tempel Nomor VA
                                                            di atas.
                                                        </span>
                                                    </li>
                                                    <li className="flex items-start gap-2.5">
                                                        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-100 font-mono text-[11px] font-semibold text-sky-800 tabular-nums">
                                                            3
                                                        </span>
                                                        <span>
                                                            Pastikan nama
                                                            tagihan{' '}
                                                            <strong>
                                                                JavaMifi Connect
                                                            </strong>{' '}
                                                            dan nominal sesuai,
                                                            lalu selesaikan
                                                            pembayaran.
                                                        </span>
                                                    </li>
                                                </ol>

                                                {order.payment_details
                                                    .how_to_pay_page && (
                                                    <a
                                                        href={
                                                            order
                                                                .payment_details
                                                                .how_to_pay_page
                                                        }
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 underline-offset-2 hover:text-sky-600 hover:underline"
                                                    >
                                                        <span>
                                                            Lihat panduan
                                                            pembayaran lengkap
                                                            dari DOKU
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
                                          'checkout_popup' &&
                                      pendingPaymentUrl ? (
                                        isQrisPayment ? (
                                            /* Mode 2a: DOKU QRIS Popup */
                                            <div className="mt-5 space-y-4">
                                                <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 sm:p-5">
                                                    <div className="flex items-start gap-3">
                                                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-700 text-white">
                                                            <QrCode
                                                                className="h-5 w-5"
                                                                aria-hidden="true"
                                                            />
                                                        </span>
                                                        <div className="min-w-0 flex-1">
                                                            <p className="text-sm font-semibold text-slate-900">
                                                                Bayar dengan
                                                                QRIS
                                                            </p>
                                                            <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                                                Scan kode QR
                                                                menggunakan
                                                                GoPay, OVO,
                                                                DANA, ShopeePay,
                                                                BCA Mobile,
                                                                Livin&apos;,
                                                                BRImo &amp;
                                                                aplikasi QRIS
                                                                lainnya.
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="mt-4 flex flex-wrap items-center gap-3">
                                                        <button
                                                            type="button"
                                                            onClick={
                                                                handleOpenDokuCheckout
                                                            }
                                                            disabled={
                                                                isDokuScriptLoading
                                                            }
                                                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-600 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-65 sm:w-auto"
                                                        >
                                                            {isDokuScriptLoading ? (
                                                                <Loader2
                                                                    className="h-4 w-4 shrink-0 animate-spin"
                                                                    aria-hidden="true"
                                                                />
                                                            ) : (
                                                                <QrCode
                                                                    className="h-4 w-4 shrink-0"
                                                                    aria-hidden="true"
                                                                />
                                                            )}
                                                            <span>
                                                                Tampilkan QRIS
                                                                Pembayaran
                                                            </span>
                                                        </button>

                                                        <a
                                                            href={
                                                                pendingPaymentUrl
                                                            }
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 underline-offset-2 hover:text-sky-600 hover:underline"
                                                        >
                                                            <span>
                                                                Buka di tab baru
                                                            </span>
                                                            <ExternalLink
                                                                className="h-3.5 w-3.5"
                                                                aria-hidden="true"
                                                            />
                                                        </a>
                                                    </div>
                                                </div>

                                                <p className="text-xs leading-relaxed text-slate-600">
                                                    Kode QR DOKU akan terbuka
                                                    pada popup di layar ini.
                                                    Setelah pembayaran berhasil,
                                                    status pesanan akan
                                                    diperbarui secara otomatis.
                                                </p>
                                            </div>
                                        ) : (
                                            /* Mode 2b: E-Wallet / DOKU Checkout Popup */
                                            <div className="mt-5 space-y-4">
                                                <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 sm:p-5">
                                                    <div className="flex items-start gap-3">
                                                        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-700 text-white">
                                                            <Wallet
                                                                className="h-5 w-5"
                                                                aria-hidden="true"
                                                            />
                                                        </span>
                                                        <div className="min-w-0 flex-1">
                                                            <p className="text-sm font-semibold text-slate-900">
                                                                Bayar dengan{' '}
                                                                {
                                                                    paymentMethodLabel
                                                                }
                                                            </p>
                                                            <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                                                Selesaikan
                                                                otorisasi
                                                                pembayaran
                                                                langsung melalui
                                                                akun{' '}
                                                                {
                                                                    paymentMethodLabel
                                                                }{' '}
                                                                Anda pada popup
                                                                DOKU.
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="mt-4 flex flex-wrap items-center gap-3">
                                                        <button
                                                            type="button"
                                                            onClick={
                                                                handleOpenDokuCheckout
                                                            }
                                                            disabled={
                                                                isDokuScriptLoading
                                                            }
                                                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-600 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-65 sm:w-auto"
                                                        >
                                                            {isDokuScriptLoading ? (
                                                                <Loader2
                                                                    className="h-4 w-4 shrink-0 animate-spin"
                                                                    aria-hidden="true"
                                                                />
                                                            ) : (
                                                                <Wallet
                                                                    className="h-4 w-4 shrink-0"
                                                                    aria-hidden="true"
                                                                />
                                                            )}
                                                            <span>
                                                                Lanjutkan
                                                                Pembayaran
                                                            </span>
                                                        </button>

                                                        <a
                                                            href={
                                                                pendingPaymentUrl
                                                            }
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 underline-offset-2 hover:text-sky-600 hover:underline"
                                                        >
                                                            <span>
                                                                Buka di tab baru
                                                            </span>
                                                            <ExternalLink
                                                                className="h-3.5 w-3.5"
                                                                aria-hidden="true"
                                                            />
                                                        </a>
                                                    </div>
                                                </div>

                                                <p className="text-xs leading-relaxed text-slate-600">
                                                    Popup pembayaran DOKU akan
                                                    terbuka langsung ke kanal{' '}
                                                    {paymentMethodLabel}.
                                                    Setelah pembayaran berhasil,
                                                    status pesanan akan
                                                    diperbarui secara otomatis.
                                                </p>
                                            </div>
                                        )
                                    ) : (
                                        <p className="mt-5 text-sm leading-relaxed text-slate-600">
                                            Menunggu konfirmasi pembayaran dari
                                            DOKU. Halaman ini akan memperbarui
                                            status secara otomatis begitu
                                            pembayaran Anda terverifikasi.
                                        </p>
                                    )}

                                    <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600">
                                        <ShieldCheck
                                            className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
                                            aria-hidden="true"
                                        />
                                        <p>
                                            Halaman ini memantau pembayaran
                                            secara otomatis setiap 4 detik.
                                            Begitu transfer terverifikasi,{' '}
                                            {isEsim
                                                ? 'E-Voucher QR & kode aktivasi eSIM Anda'
                                                : isJavasim
                                                  ? 'kode booking / resi JavaSIM Anda'
                                                  : 'kode booking logistik Pocket WiFi Anda'}{' '}
                                            akan langsung dikirimkan secara aman
                                            ke email{' '}
                                            <strong className="font-semibold text-slate-900">
                                                {order.masked_email}
                                            </strong>
                                            .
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
                                                Proses Pemenuhan Mengalami
                                                Kendala
                                            </h2>
                                            <p className="mt-1.5 text-sm leading-relaxed text-rose-800">
                                                Pembayaran telah diterima, namun
                                                proses penyiapan pesanan
                                                mengalami kendala sementara. Tim
                                                kami akan segera
                                                menindaklanjuti.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ) : order.fulfillment_status === 'FULFILLED' ? (
                                <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-xs sm:p-7">
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div className="flex items-center gap-3">
                                            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0C1E35] text-amber-300">
                                                <MailCheck
                                                    className="h-5 w-5"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            <div>
                                                <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                                                    {isEsim
                                                        ? 'E-Voucher Java eSIM Terkirim ke Email'
                                                        : isJavasim
                                                          ? 'Kode Booking / Resi JavaSIM Terkirim'
                                                          : 'Kode Booking Pocket WiFi Terkirim'}
                                                </h2>
                                                <p className="text-xs text-slate-500">
                                                    Pembayaran terverifikasi
                                                    &amp; detail akses telah
                                                    dikirimkan ke inbox Anda.
                                                </p>
                                            </div>
                                        </div>

                                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                                            <CheckCircle2
                                                className="h-3.5 w-3.5"
                                                aria-hidden="true"
                                            />
                                            <span>Terkirim ke Email</span>
                                        </span>
                                    </div>

                                    {/* Protected Email Delivery Notice */}
                                    <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
                                        <div className="flex items-start gap-3">
                                            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700">
                                                <Lock
                                                    className="h-4 w-4"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            <div className="min-w-0">
                                                <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
                                                    Dikirim Eksklusif ke Email
                                                    Terdaftar
                                                </p>
                                                <p className="mt-1 font-mono text-sm font-semibold text-slate-900">
                                                    {order.masked_email}
                                                </p>
                                                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                                    Demi keamanan pesanan Anda,{' '}
                                                    {isEsim
                                                        ? 'QR Code aktivasi dan kode LPA eSIM'
                                                        : 'kode booking pengambilan / nomor resi'}{' '}
                                                    hanya dikirimkan ke alamat
                                                    email yang Anda daftarkan
                                                    saat checkout dan tidak
                                                    ditampilkan pada halaman
                                                    pelacakan publik.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {isEsim ? (
                                        <div className="mt-5">
                                            <h3 className="text-sm font-semibold text-slate-900">
                                                Langkah Selanjutnya (3 Langkah
                                                Cepat)
                                            </h3>
                                            <ol className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-600">
                                                <li className="flex items-start gap-2.5">
                                                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-100 font-mono text-[11px] font-semibold text-sky-800 tabular-nums">
                                                        1
                                                    </span>
                                                    <span>
                                                        Buka email dari{' '}
                                                        <strong>
                                                            JavaMifi Connect
                                                        </strong>{' '}
                                                        pada inbox{' '}
                                                        <strong className="font-mono">
                                                            {order.masked_email}
                                                        </strong>{' '}
                                                        (cek juga folder Spam /
                                                        Promotions bila belum
                                                        terlihat).
                                                    </span>
                                                </li>
                                                <li className="flex items-start gap-2.5">
                                                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-100 font-mono text-[11px] font-semibold text-sky-800 tabular-nums">
                                                        2
                                                    </span>
                                                    <span>
                                                        Buka{' '}
                                                        <strong>
                                                            Pengaturan &gt;
                                                            Seluler / SIM &gt;
                                                            Tambah eSIM
                                                        </strong>
                                                        , lalu pindai QR Code
                                                        atau salin kode LPA dari
                                                        email tersebut.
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
                                                        setibanya di negara
                                                        tujuan untuk langsung
                                                        terhubung.
                                                    </span>
                                                </li>
                                            </ol>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="mt-5 space-y-2.5 text-sm leading-relaxed text-slate-700">
                                                <h3 className="font-semibold text-slate-900">
                                                    {isJavasim
                                                        ? 'Instruksi Pengambilan & Pemasangan JavaSIM'
                                                        : 'Instruksi Penerimaan Unit'}
                                                </h3>
                                                {order.delivery_method ===
                                                'airport_pickup' ? (
                                                    <p>
                                                        Buka email konfirmasi
                                                        Anda dan tunjukkan{' '}
                                                        <strong>
                                                            kode booking
                                                        </strong>{' '}
                                                        di dalam email kepada
                                                        petugas di{' '}
                                                        <strong>
                                                            Booth JavaMifi
                                                            Bandara
                                                            Soekarno-Hatta (Buka
                                                            24 Jam, Terminal 2
                                                            &amp; Terminal 3
                                                            Keberangkatan
                                                            Internasional)
                                                        </strong>{' '}
                                                        pada tanggal
                                                        keberangkatan Anda
                                                        {isJavasim
                                                            ? ' untuk mengambil kartu fisik JavaSIM.'
                                                            : '.'}
                                                    </p>
                                                ) : (
                                                    <p>
                                                        {isJavasim
                                                            ? 'Kartu fisik JavaSIM Anda akan '
                                                            : 'Unit modem Pocket WiFi Anda akan '}
                                                        dikirimkan oleh kurir
                                                        logistik JavaMifi pada{' '}
                                                        <strong>
                                                            H-1 sebelum tanggal
                                                            keberangkatan
                                                        </strong>
                                                        . Nomor resi pengiriman
                                                        telah dikirimkan ke
                                                        email{' '}
                                                        <strong className="font-mono">
                                                            {order.masked_email}
                                                        </strong>
                                                        .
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
                                                            Kartu Prabayar Beli
                                                            Putus:
                                                        </strong>{' '}
                                                        Pasang kartu JavaSIM
                                                        langsung ke slot SIM
                                                        ponsel Anda saat tiba di
                                                        negara tujuan dan
                                                        aktifkan Data Roaming.
                                                        Kartu tidak perlu
                                                        dikembalikan setelah
                                                        perjalanan selesai.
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
                                                            Pengembalian Deposit
                                                            Rp 500.000:
                                                        </strong>{' '}
                                                        Kembalikan unit modem
                                                        beserta kelengkapannya
                                                        melalui Booth Bandara
                                                        atau kurir mitra setelah
                                                        kembali ke Indonesia
                                                        untuk pengembalian penuh
                                                        deposit Anda.
                                                    </p>
                                                </div>
                                            )}
                                        </>
                                    )}
                                </div>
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
                                                Menyiapkan &amp; Mengirim{' '}
                                                {isEsim
                                                    ? 'E-Voucher eSIM'
                                                    : isJavasim
                                                      ? 'Kode Booking / Resi JavaSIM'
                                                      : 'Kode Booking Logistik'}
                                            </h2>
                                            <p className="mt-1.5 text-sm leading-relaxed text-sky-900">
                                                Pembayaran diterima! Pesanan
                                                Anda sedang diproses dan kode{' '}
                                                {isEsim
                                                    ? 'aktivasi eSIM beserta QR Code'
                                                    : 'booking / resi pengiriman'}{' '}
                                                akan segera dikirimkan ke email{' '}
                                                <strong className="font-mono">
                                                    {order.masked_email}
                                                </strong>
                                                .
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </Reveal>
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

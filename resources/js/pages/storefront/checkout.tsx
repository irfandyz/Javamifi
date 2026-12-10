import { Head, Link, router } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    Building2,
    Calendar,
    CalendarClock,
    Cpu,
    Landmark,
    Loader2,
    Minus,
    Plus,
    ShieldCheck,
    Smartphone,
    Truck,
    Wallet,
    Wifi,
    Zap,
} from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { Reveal } from '@/components/storefront/reveal';
import GuestLayout from '@/layouts/guest-layout';
import { cn } from '@/lib/utils';
import { home } from '@/routes';
import { store as checkoutStore } from '@/routes/api/v1/checkout';
import { show as orderStatusRoute } from '@/routes/storefront/orders';
import {
    formatIdr,
    getCountryCode,
    getRegionScopeLabel,
    isPackageProduct,
    type ApiResponse,
    type CheckoutApiSuccessData,
    type CheckoutPageProps,
    type DeliveryMethod,
    type PaymentMethod,
} from '@/types/storefront';

const POCKET_WIFI_DEPOSIT_IDR = 500_000;
const MIN_POCKET_WIFI_DAYS = 3;
const MAX_DURATION_DAYS = 30;
const DEFAULT_DURATION_DAYS = 5;
const LAST_ORDER_STORAGE_KEY = 'javamifi_last_order';

interface PaymentMethodOption {
    value: PaymentMethod;
    label: string;
    description: string;
    icon: typeof Landmark;
}

interface PaymentMethodGroup {
    id: string;
    title: string;
    badge?: string;
    options: readonly PaymentMethodOption[];
}

const PAYMENT_METHOD_GROUPS: readonly PaymentMethodGroup[] = [
    {
        id: 'virtual-account',
        title: 'Virtual Account',
        badge: 'Nomor VA tampil langsung • Verifikasi otomatis',
        options: [
            {
                value: 'VIRTUAL_ACCOUNT_BCA',
                label: 'BCA Virtual Account',
                description:
                    'Verifikasi otomatis via m-BCA, KlikBCA, atau ATM BCA.',
                icon: Landmark,
            },
            {
                value: 'VIRTUAL_ACCOUNT_BANK_MANDIRI',
                label: 'Mandiri Virtual Account',
                description:
                    "Verifikasi otomatis via Livin' by Mandiri atau ATM Mandiri.",
                icon: Landmark,
            },
            {
                value: 'VIRTUAL_ACCOUNT_BRI',
                label: 'BRI Virtual Account',
                description: 'Verifikasi otomatis via BRImo atau ATM BRI.',
                icon: Landmark,
            },
            {
                value: 'VIRTUAL_ACCOUNT_BNI',
                label: 'BNI Virtual Account',
                description:
                    'Verifikasi otomatis via BNI Mobile Banking atau ATM BNI.',
                icon: Landmark,
            },
            {
                value: 'VIRTUAL_ACCOUNT_BANK_PERMATA',
                label: 'Permata Virtual Account',
                description:
                    'Verifikasi otomatis via PermataMobile X atau ATM Permata.',
                icon: Landmark,
            },
        ],
    },
    {
        id: 'e-wallet',
        title: 'E-Wallet',
        badge: 'Popup DOKU langsung ke E-Wallet pilihan',
        options: [
            {
                value: 'EMONEY_DANA',
                label: 'DANA',
                description:
                    'Bayar instan melalui akun DANA pada popup DOKU.',
                icon: Wallet,
            },
            {
                value: 'EMONEY_OVO',
                label: 'OVO',
                description:
                    'Bayar instan melalui aplikasi OVO pada popup DOKU.',
                icon: Wallet,
            },
            {
                value: 'EMONEY_SHOPEE_PAY',
                label: 'ShopeePay',
                description:
                    'Bayar instan melalui akun ShopeePay pada popup DOKU.',
                icon: Wallet,
            },
            {
                value: 'EMONEY_LINKAJA',
                label: 'LinkAja',
                description:
                    'Bayar instan melalui aplikasi LinkAja pada popup DOKU.',
                icon: Wallet,
            },
        ],
    },
];

function getTodayIsoDate(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function CheckoutContent({ product }: CheckoutPageProps) {
    const isDigital = product.type === 'esim';
    const isJavasim = product.type === 'javasim';
    const requiresPhysicalDelivery =
        product.type === 'pocket_wifi' || product.type === 'javasim';
    const hasDeposit = product.type === 'pocket_wifi';
    const isPackage = isPackageProduct(product);
    const validityDays = Math.max(
        1,
        product.specs?.validity_days ?? DEFAULT_DURATION_DAYS,
    );
    const minDurationDays = isPackage
        ? validityDays
        : Math.max(
              MIN_POCKET_WIFI_DAYS,
              product.specs?.min_days ?? MIN_POCKET_WIFI_DAYS,
          );
    const countryCode = getCountryCode(product.country, product.region_scope);
    const scopeLabel = getRegionScopeLabel(product.region_scope);
    const minDate = useMemo(() => getTodayIsoDate(), []);

    const [customerName, setCustomerName] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');
    const [customerWhatsapp, setCustomerWhatsapp] = useState('');
    const [departureDate, setDepartureDate] = useState(minDate);
    const [durationDays, setDurationDays] = useState(
        isPackage ? validityDays : DEFAULT_DURATION_DAYS,
    );
    const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>(
        isDigital ? 'digital' : 'airport_pickup',
    );
    const [deliveryAddress, setDeliveryAddress] = useState('');
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
        'VIRTUAL_ACCOUNT_BCA',
    );

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [globalError, setGlobalError] = useState<string | null>(null);

    const subtotalIdr = isPackage
        ? product.price_per_day_idr
        : product.price_per_day_idr * durationDays;
    const depositIdr = hasDeposit ? POCKET_WIFI_DEPOSIT_IDR : 0;
    const totalIdr = subtotalIdr + depositIdr;

    const clearFieldError = (field: string) => {
        setFieldErrors((prev) => {
            if (!(field in prev)) {
                return prev;
            }
            const next = { ...prev };
            delete next[field];

            return next;
        });
    };

    const handleDurationStep = (delta: number) => {
        setDurationDays((prev) =>
            Math.min(
                MAX_DURATION_DAYS,
                Math.max(minDurationDays, prev + delta),
            ),
        );
        clearFieldError('duration_days');
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setIsSubmitting(true);
        setFieldErrors({});
        setGlobalError(null);

        try {
            const response = await fetch(checkoutStore.url(), {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    product_id: product.id,
                    customer_name: customerName.trim(),
                    customer_email: customerEmail.trim(),
                    customer_whatsapp: customerWhatsapp.trim(),
                    departure_date: departureDate,
                    duration_days: isPackage ? validityDays : durationDays,
                    delivery_method: isDigital ? 'digital' : deliveryMethod,
                    delivery_address:
                        requiresPhysicalDelivery &&
                        deliveryMethod === 'home_delivery'
                            ? deliveryAddress.trim()
                            : null,
                    payment_method: paymentMethod,
                }),
            });

            const payload = (await response
                .json()
                .catch(
                    () => null,
                )) as ApiResponse<CheckoutApiSuccessData> | null;

            if (response.status === 422 && payload?.errors) {
                const nextErrors: Record<string, string> = {};
                for (const [key, messages] of Object.entries(payload.errors)) {
                    if (Array.isArray(messages) && messages[0]) {
                        nextErrors[key] = messages[0];
                    }
                }
                setFieldErrors(nextErrors);
                setGlobalError(
                    'Mohon periksa kembali kolom formulir yang ditandai di bawah ini.',
                );

                return;
            }

            if (
                !response.ok ||
                payload?.status !== 'success' ||
                !payload.data
            ) {
                setGlobalError(
                    payload?.message ||
                        'Gagal menyiapkan sesi pembayaran DOKU. Silakan coba beberapa saat lagi.',
                );

                return;
            }

            try {
                window.localStorage.setItem(
                    LAST_ORDER_STORAGE_KEY,
                    JSON.stringify({
                        order_code: payload.data.order_code,
                        product_name: product.name,
                        saved_at: new Date().toISOString(),
                    }),
                );
            } catch {
                // Ignore storage errors in private browsing or restricted environments.
            }

            router.visit(orderStatusRoute.url(payload.data.order_code));
        } catch {
            setGlobalError(
                'Koneksi jaringan terganggu saat menghubungi server checkout. Periksa koneksi internet Anda lalu coba lagi.',
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-slate-50">
            {/* Compact Maritime Header Strip */}
            <div className="relative overflow-hidden bg-gradient-to-r from-[#0C1E35] via-[#0E3156] to-[#0369A1] text-white">
                <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
                    <Link
                        href={home()}
                        className="inline-flex items-center gap-2 rounded-xl text-sm font-medium text-sky-200 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1E35] focus-visible:outline-none"
                    >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        <span>Kembali ke Katalog</span>
                    </Link>

                    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <div className="inline-flex items-center gap-2.5">
                                <span
                                    aria-hidden="true"
                                    className="h-px w-6 bg-amber-400"
                                />
                                <span className="text-[11px] font-semibold tracking-[0.16em] text-sky-300 uppercase">
                                    Pesan Cepat Tanpa Login
                                </span>
                            </div>
                            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                                Checkout Pemesanan
                            </h1>
                            <p className="mt-1.5 text-sm leading-relaxed text-sky-100/85">
                                Lengkapi data perjalanan Anda untuk menerima
                                {isDigital
                                    ? ' E-Voucher QR & kode LPA secara otomatis.'
                                    : isJavasim
                                      ? ' kode booking / resi pengiriman kartu fisik JavaSIM.'
                                      : ' kode booking Pocket WiFi & jadwal pengiriman.'}
                            </p>
                        </div>

                        <div className="inline-flex items-center gap-2 self-start rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-sky-100 sm:self-auto">
                            <ShieldCheck
                                className="h-4 w-4 text-amber-300"
                                aria-hidden="true"
                            />
                            <span>Pembayaran Aman DOKU Checkout</span>
                        </div>
                    </div>
                </div>
            </div>

            <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
                {/* Global Error Banner */}
                {globalError && (
                    <div
                        role="alert"
                        className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
                    >
                        <AlertCircle
                            className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
                            aria-hidden="true"
                        />
                        <div className="flex-1">
                            <p className="font-semibold text-rose-900">
                                Terjadi kendala saat memproses checkout
                            </p>
                            <p className="mt-0.5 leading-relaxed">
                                {globalError}
                            </p>
                        </div>
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start"
                >
                    {/* Left Column: Checkout Form (7 cols) */}
                    <Reveal
                        variant="up"
                        delayMs={0}
                        className="space-y-6 lg:col-span-7"
                    >
                        {/* Section 1: Data Pelanggan */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
                            <div className="flex items-center gap-3">
                                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-700 font-mono text-xs font-semibold text-white tabular-nums">
                                    1
                                </span>
                                <div>
                                    <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                                        Data Pelanggan
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Digunakan untuk pengiriman E-Voucher dan
                                        koordinasi pesanan Anda.
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 space-y-4">
                                <div>
                                    <label
                                        htmlFor="customer_name"
                                        className="block text-sm font-medium text-slate-800"
                                    >
                                        Nama Lengkap{' '}
                                        <span className="text-rose-600">*</span>
                                    </label>
                                    <input
                                        id="customer_name"
                                        name="customer_name"
                                        type="text"
                                        required
                                        disabled={isSubmitting}
                                        value={customerName}
                                        onChange={(e) => {
                                            setCustomerName(e.target.value);
                                            clearFieldError('customer_name');
                                        }}
                                        placeholder="Contoh: Budi Santoso"
                                        aria-invalid={Boolean(
                                            fieldErrors.customer_name,
                                        )}
                                        className={cn(
                                            'mt-1.5 h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500',
                                            fieldErrors.customer_name
                                                ? 'border-rose-300 focus-visible:ring-rose-500'
                                                : 'border-slate-200',
                                        )}
                                    />
                                    {fieldErrors.customer_name && (
                                        <p className="mt-1.5 text-xs font-medium text-rose-600">
                                            {fieldErrors.customer_name}
                                        </p>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div>
                                        <label
                                            htmlFor="customer_email"
                                            className="block text-sm font-medium text-slate-800"
                                        >
                                            Alamat Email{' '}
                                            <span className="text-rose-600">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            id="customer_email"
                                            name="customer_email"
                                            type="email"
                                            required
                                            disabled={isSubmitting}
                                            value={customerEmail}
                                            onChange={(e) => {
                                                setCustomerEmail(
                                                    e.target.value,
                                                );
                                                clearFieldError(
                                                    'customer_email',
                                                );
                                            }}
                                            placeholder="nama@email.com"
                                            aria-invalid={Boolean(
                                                fieldErrors.customer_email,
                                            )}
                                            className={cn(
                                                'mt-1.5 h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500',
                                                fieldErrors.customer_email
                                                    ? 'border-rose-300 focus-visible:ring-rose-500'
                                                    : 'border-slate-200',
                                            )}
                                        />
                                        <p className="mt-1.5 text-xs text-slate-500">
                                            E-Voucher &amp; tautan tracking
                                            dikirim ke email ini
                                        </p>
                                        {fieldErrors.customer_email && (
                                            <p className="mt-1 text-xs font-medium text-rose-600">
                                                {fieldErrors.customer_email}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="customer_whatsapp"
                                            className="block text-sm font-medium text-slate-800"
                                        >
                                            Nomor WhatsApp{' '}
                                            <span className="text-rose-600">
                                                *
                                            </span>
                                        </label>
                                        <input
                                            id="customer_whatsapp"
                                            name="customer_whatsapp"
                                            type="tel"
                                            required
                                            disabled={isSubmitting}
                                            value={customerWhatsapp}
                                            onChange={(e) => {
                                                setCustomerWhatsapp(
                                                    e.target.value,
                                                );
                                                clearFieldError(
                                                    'customer_whatsapp',
                                                );
                                            }}
                                            placeholder="081234567890"
                                            aria-invalid={Boolean(
                                                fieldErrors.customer_whatsapp,
                                            )}
                                            className={cn(
                                                'mt-1.5 h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500',
                                                fieldErrors.customer_whatsapp
                                                    ? 'border-rose-300 focus-visible:ring-rose-500'
                                                    : 'border-slate-200',
                                            )}
                                        />
                                        <p className="mt-1.5 text-xs text-slate-500">
                                            Format aktif Indonesia (08... atau
                                            628...)
                                        </p>
                                        {fieldErrors.customer_whatsapp && (
                                            <p className="mt-1 text-xs font-medium text-rose-600">
                                                {fieldErrors.customer_whatsapp}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section 2: Detail Perjalanan */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
                            <div className="flex items-center gap-3">
                                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-700 font-mono text-xs font-semibold text-white tabular-nums">
                                    2
                                </span>
                                <div>
                                    <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                                        Detail Perjalanan
                                    </h2>
                                    <p className="text-xs text-slate-500 tabular-nums">
                                        {isPackage
                                            ? `Tentukan tanggal keberangkatan untuk masa aktif paket ${validityDays} hari.`
                                            : `Tentukan tanggal keberangkatan dan durasi sewa (minimal ${minDurationDays} hari, maks. 30 hari).`}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label
                                        htmlFor="departure_date"
                                        className="block text-sm font-medium text-slate-800"
                                    >
                                        Tanggal Berangkat{' '}
                                        <span className="text-rose-600">*</span>
                                    </label>
                                    <div className="relative mt-1.5">
                                        <Calendar
                                            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                                            aria-hidden="true"
                                        />
                                        <input
                                            id="departure_date"
                                            name="departure_date"
                                            type="date"
                                            required
                                            min={minDate}
                                            disabled={isSubmitting}
                                            value={departureDate}
                                            onChange={(e) => {
                                                setDepartureDate(
                                                    e.target.value,
                                                );
                                                clearFieldError(
                                                    'departure_date',
                                                );
                                            }}
                                            aria-invalid={Boolean(
                                                fieldErrors.departure_date,
                                            )}
                                            className={cn(
                                                'h-11 w-full rounded-xl border bg-white pr-3.5 pl-10 text-sm text-slate-900 tabular-nums focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500',
                                                fieldErrors.departure_date
                                                    ? 'border-rose-300 focus-visible:ring-rose-500'
                                                    : 'border-slate-200',
                                            )}
                                        />
                                    </div>
                                    {fieldErrors.departure_date && (
                                        <p className="mt-1.5 text-xs font-medium text-rose-600">
                                            {fieldErrors.departure_date}
                                        </p>
                                    )}
                                </div>

                                {isPackage ? (
                                    <div>
                                        <span className="block text-sm font-medium text-slate-800">
                                            Masa Aktif Paket
                                        </span>
                                        <div className="mt-1.5 flex h-11 items-center justify-between rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 text-sm">
                                            <span className="inline-flex items-center gap-2 font-semibold text-sky-950 tabular-nums">
                                                <CalendarClock
                                                    className="h-4 w-4 text-sky-700"
                                                    aria-hidden="true"
                                                />
                                                <span>{validityDays} Hari</span>
                                            </span>
                                            <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-sky-700 ring-1 ring-sky-200">
                                                Beli Putus
                                            </span>
                                        </div>
                                        <p className="mt-1.5 text-xs text-slate-500">
                                            Harga final per paket, tanpa sewa
                                            harian.
                                        </p>
                                    </div>
                                ) : (
                                    <div>
                                        <label
                                            htmlFor="duration_days"
                                            className="block text-sm font-medium text-slate-800"
                                        >
                                            Durasi Sewa (Hari){' '}
                                            <span className="text-rose-600">
                                                *
                                            </span>
                                        </label>
                                        <div className="mt-1.5 flex items-center gap-2">
                                            <button
                                                type="button"
                                                disabled={
                                                    isSubmitting ||
                                                    durationDays <=
                                                        minDurationDays
                                                }
                                                onClick={() =>
                                                    handleDurationStep(-1)
                                                }
                                                aria-label="Kurangi durasi 1 hari"
                                                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45"
                                            >
                                                <Minus
                                                    className="h-4 w-4"
                                                    aria-hidden="true"
                                                />
                                            </button>

                                            <div className="relative flex-1">
                                                <input
                                                    id="duration_days"
                                                    name="duration_days"
                                                    type="number"
                                                    min={minDurationDays}
                                                    max={MAX_DURATION_DAYS}
                                                    required
                                                    disabled={isSubmitting}
                                                    value={durationDays}
                                                    onChange={(e) => {
                                                        const parsed = Number(
                                                            e.target.value,
                                                        );
                                                        if (
                                                            !Number.isNaN(
                                                                parsed,
                                                            )
                                                        ) {
                                                            setDurationDays(
                                                                Math.min(
                                                                    MAX_DURATION_DAYS,
                                                                    Math.max(
                                                                        minDurationDays,
                                                                        Math.trunc(
                                                                            parsed,
                                                                        ),
                                                                    ),
                                                                ),
                                                            );
                                                            clearFieldError(
                                                                'duration_days',
                                                            );
                                                        }
                                                    }}
                                                    className="h-11 w-full rounded-xl border border-slate-200 bg-white pr-12 pl-3 text-center text-sm font-semibold text-slate-900 tabular-nums focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-slate-50"
                                                />
                                                <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs font-medium text-slate-500">
                                                    hari
                                                </span>
                                            </div>

                                            <button
                                                type="button"
                                                disabled={
                                                    isSubmitting ||
                                                    durationDays >=
                                                        MAX_DURATION_DAYS
                                                }
                                                onClick={() =>
                                                    handleDurationStep(1)
                                                }
                                                aria-label="Tambah durasi 1 hari"
                                                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45"
                                            >
                                                <Plus
                                                    className="h-4 w-4"
                                                    aria-hidden="true"
                                                />
                                            </button>
                                        </div>
                                        <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
                                            Minimal sewa {minDurationDays} hari
                                            (maks. {MAX_DURATION_DAYS} hari)
                                        </p>
                                        {fieldErrors.duration_days && (
                                            <p className="mt-1 text-xs font-medium text-rose-600">
                                                {fieldErrors.duration_days}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Section 3: Metode Pengiriman / Aktivasi */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
                            <div className="flex items-center gap-3">
                                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-700 font-mono text-xs font-semibold text-white tabular-nums">
                                    3
                                </span>
                                <div>
                                    <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                                        {isDigital
                                            ? 'Metode Aktivasi Digital'
                                            : 'Metode Pengambilan / Pengiriman'}
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        {isDigital
                                            ? 'Profil eSIM dikirim langsung tanpa logistik fisik.'
                                            : isJavasim
                                              ? 'Pilih cara menerima kartu fisik JavaSIM Anda.'
                                              : 'Pilih cara menerima unit modem Pocket WiFi Anda.'}
                                    </p>
                                </div>
                            </div>

                            {isDigital ? (
                                <div className="mt-5 flex items-start gap-3.5 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sky-900">
                                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-700 text-white">
                                        <Zap
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div>
                                        <p className="text-sm font-semibold text-sky-950">
                                            Pengiriman Digital Instan
                                        </p>
                                        <p className="mt-1 text-sm leading-relaxed text-sky-800">
                                            QR &amp; kode LPA dikirim otomatis
                                            ke email setelah bayar dan langsung
                                            tampil di halaman status pesanan
                                            Anda.
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="mt-5 space-y-4">
                                    <div
                                        role="radiogroup"
                                        aria-label={
                                            isJavasim
                                                ? 'Metode pengiriman JavaSIM'
                                                : 'Metode pengiriman Pocket WiFi'
                                        }
                                        className="grid grid-cols-1 gap-3.5 sm:grid-cols-2"
                                    >
                                        <label
                                            className={cn(
                                                'flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-all',
                                                deliveryMethod ===
                                                    'airport_pickup'
                                                    ? 'border-sky-700 bg-sky-50/70 ring-1 ring-sky-700'
                                                    : 'border-slate-200 bg-white hover:border-sky-300',
                                                isSubmitting &&
                                                    'cursor-not-allowed opacity-60',
                                            )}
                                        >
                                            <input
                                                type="radio"
                                                name="delivery_method"
                                                value="airport_pickup"
                                                disabled={isSubmitting}
                                                checked={
                                                    deliveryMethod ===
                                                    'airport_pickup'
                                                }
                                                onChange={() => {
                                                    setDeliveryMethod(
                                                        'airport_pickup',
                                                    );
                                                    clearFieldError(
                                                        'delivery_method',
                                                    );
                                                    clearFieldError(
                                                        'delivery_address',
                                                    );
                                                }}
                                                className="mt-1 h-4 w-4 accent-sky-700"
                                            />
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <Building2
                                                        className="h-4 w-4 text-sky-700"
                                                        aria-hidden="true"
                                                    />
                                                    <span className="text-sm font-semibold text-slate-900">
                                                        Airport Pickup
                                                    </span>
                                                </div>
                                                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                                    Booth Bandara Soekarno-Hatta
                                                    24 Jam (Terminal 2 &amp; 3)
                                                </p>
                                            </div>
                                        </label>

                                        <label
                                            className={cn(
                                                'flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-all',
                                                deliveryMethod ===
                                                    'home_delivery'
                                                    ? 'border-sky-700 bg-sky-50/70 ring-1 ring-sky-700'
                                                    : 'border-slate-200 bg-white hover:border-sky-300',
                                                isSubmitting &&
                                                    'cursor-not-allowed opacity-60',
                                            )}
                                        >
                                            <input
                                                type="radio"
                                                name="delivery_method"
                                                value="home_delivery"
                                                disabled={isSubmitting}
                                                checked={
                                                    deliveryMethod ===
                                                    'home_delivery'
                                                }
                                                onChange={() => {
                                                    setDeliveryMethod(
                                                        'home_delivery',
                                                    );
                                                    clearFieldError(
                                                        'delivery_method',
                                                    );
                                                }}
                                                className="mt-1 h-4 w-4 accent-sky-700"
                                            />
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <Truck
                                                        className="h-4 w-4 text-sky-700"
                                                        aria-hidden="true"
                                                    />
                                                    <span className="text-sm font-semibold text-slate-900">
                                                        Home Delivery
                                                    </span>
                                                </div>
                                                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                                    Pengiriman Kurir H-1 ke
                                                    Alamat Rumah / Kantor Anda
                                                </p>
                                            </div>
                                        </label>
                                    </div>

                                    {fieldErrors.delivery_method && (
                                        <p className="text-xs font-medium text-rose-600">
                                            {fieldErrors.delivery_method}
                                        </p>
                                    )}

                                    {deliveryMethod === 'home_delivery' && (
                                        <div className="pt-1">
                                            <label
                                                htmlFor="delivery_address"
                                                className="block text-sm font-medium text-slate-800"
                                            >
                                                Alamat Pengiriman Lengkap{' '}
                                                <span className="text-rose-600">
                                                    *
                                                </span>
                                            </label>
                                            <textarea
                                                id="delivery_address"
                                                name="delivery_address"
                                                rows={3}
                                                required
                                                disabled={isSubmitting}
                                                value={deliveryAddress}
                                                onChange={(e) => {
                                                    setDeliveryAddress(
                                                        e.target.value,
                                                    );
                                                    clearFieldError(
                                                        'delivery_address',
                                                    );
                                                }}
                                                placeholder="Nama jalan, nomor rumah/gedung, kecamatan, kota, dan kode pos..."
                                                aria-invalid={Boolean(
                                                    fieldErrors.delivery_address,
                                                )}
                                                className={cn(
                                                    'mt-1.5 w-full rounded-xl border bg-white p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500',
                                                    fieldErrors.delivery_address
                                                        ? 'border-rose-300 focus-visible:ring-rose-500'
                                                        : 'border-slate-200',
                                                )}
                                            />
                                            {fieldErrors.delivery_address && (
                                                <p className="mt-1.5 text-xs font-medium text-rose-600">
                                                    {
                                                        fieldErrors.delivery_address
                                                    }
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Section 4: Pilih Metode Pembayaran */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
                            <div className="flex items-center gap-3">
                                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-700 font-mono text-xs font-semibold text-white tabular-nums">
                                    4
                                </span>
                                <div>
                                    <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                                        Pilih Metode Pembayaran
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        Pilih metode pembayaran spesifik agar
                                        transaksi diproses langsung sesuai kanal
                                        pilihan Anda.
                                    </p>
                                </div>
                            </div>

                            <div
                                role="radiogroup"
                                aria-label="Metode pembayaran DOKU"
                                className="mt-5 space-y-6"
                            >
                                {PAYMENT_METHOD_GROUPS.map((group) => (
                                    <div key={group.id} className="space-y-3">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <h3 className="text-xs font-semibold tracking-wider text-slate-600 uppercase">
                                                {group.title}
                                            </h3>
                                            {group.badge && (
                                                <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-[11px] font-medium text-sky-700">
                                                    {group.badge}
                                                </span>
                                            )}
                                        </div>

                                        <div
                                            className={cn(
                                                'grid grid-cols-1 gap-3',
                                                group.options.length > 1 &&
                                                    'sm:grid-cols-2',
                                            )}
                                        >
                                            {group.options.map((option) => {
                                                const Icon = option.icon;
                                                const isSelected =
                                                    paymentMethod ===
                                                    option.value;

                                                return (
                                                    <label
                                                        key={option.value}
                                                        className={cn(
                                                            'flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-all',
                                                            isSelected
                                                                ? 'border-sky-700 bg-sky-50/70 ring-1 ring-sky-700'
                                                                : 'border-slate-200 bg-white hover:border-sky-300',
                                                            isSubmitting &&
                                                                'cursor-not-allowed opacity-60',
                                                        )}
                                                    >
                                                        <input
                                                            type="radio"
                                                            name="payment_method"
                                                            value={option.value}
                                                            disabled={
                                                                isSubmitting
                                                            }
                                                            checked={isSelected}
                                                            onChange={() => {
                                                                setPaymentMethod(
                                                                    option.value,
                                                                );
                                                                clearFieldError(
                                                                    'payment_method',
                                                                );
                                                            }}
                                                            className="mt-1 h-4 w-4 accent-sky-700"
                                                        />
                                                        <div className="min-w-0 flex-1">
                                                            <div className="flex items-center gap-2">
                                                                <Icon
                                                                    className="h-4 w-4 shrink-0 text-sky-700"
                                                                    aria-hidden="true"
                                                                />
                                                                <span className="text-sm font-semibold text-slate-900">
                                                                    {
                                                                        option.label
                                                                    }
                                                                </span>
                                                            </div>
                                                            <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                                                {
                                                                    option.description
                                                                }
                                                            </p>
                                                        </div>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {fieldErrors.payment_method && (
                                <p className="mt-3 text-xs font-medium text-rose-600">
                                    {fieldErrors.payment_method}
                                </p>
                            )}
                        </div>
                    </Reveal>

                    {/* Right Column: Sticky Order Summary (5 cols) */}
                    <aside className="lg:sticky lg:top-24 lg:col-span-5">
                        <Reveal variant="scale" delayMs={100}>
                            <div className="rounded-2xl border border-t-2 border-slate-200 border-t-amber-400 bg-white p-6 shadow-xs sm:p-7">
                                <h2 className="text-lg font-semibold tracking-tight text-slate-900">
                                    Ringkasan Pesanan
                                </h2>

                                {/* Product Info */}
                                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        {isDigital ? (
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

                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
                                            <span>{scopeLabel}</span>
                                            <span aria-hidden="true">
                                                &bull;
                                            </span>
                                            <span className="font-mono font-semibold text-slate-900">
                                                {countryCode}
                                            </span>
                                        </span>
                                    </div>

                                    <h3 className="mt-3 text-base font-semibold tracking-tight text-slate-900">
                                        {product.name}
                                    </h3>
                                    <p className="mt-1 text-xs text-slate-600">
                                        Destinasi: {product.country} &bull;
                                        Kuota: {product.quota_label}
                                    </p>
                                    {product.specs?.coverage_summary && (
                                        <p className="mt-1 text-xs text-slate-500">
                                            Cakupan:{' '}
                                            {product.specs.coverage_summary}
                                        </p>
                                    )}
                                </div>

                                {/* Pricing Breakdown */}
                                <dl className="mt-5 space-y-3 text-sm">
                                    <div className="flex items-center justify-between gap-4">
                                        <dt className="text-slate-600 tabular-nums">
                                            {isPackage
                                                ? `1 × Paket (${validityDays} Hari)`
                                                : `${formatIdr(product.price_per_day_idr)} × ${durationDays} hari`}
                                        </dt>
                                        <dd className="font-medium text-slate-900 tabular-nums">
                                            {formatIdr(subtotalIdr)}
                                        </dd>
                                    </div>

                                    {hasDeposit && depositIdr > 0 && (
                                        <div className="flex items-center justify-between gap-4">
                                            <dt className="text-slate-600">
                                                Deposit Perangkat
                                            </dt>
                                            <dd className="tabular-nums">
                                                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 tabular-nums">
                                                    <ShieldCheck
                                                        className="h-3.5 w-3.5"
                                                        aria-hidden="true"
                                                    />
                                                    <span>
                                                        {formatIdr(depositIdr)}{' '}
                                                        Refundable
                                                    </span>
                                                </span>
                                            </dd>
                                        </div>
                                    )}

                                    <div className="border-t border-slate-200 pt-3.5">
                                        <div className="flex items-baseline justify-between gap-4">
                                            <dt className="text-base font-semibold text-slate-900">
                                                Total Bayar (IDR)
                                            </dt>
                                            <dd className="text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
                                                {formatIdr(totalIdr)}
                                            </dd>
                                        </div>
                                    </div>
                                </dl>

                                {/* Deposit / Physical / Instant Note */}
                                {hasDeposit ? (
                                    <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900">
                                        <ShieldCheck
                                            className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
                                            aria-hidden="true"
                                        />
                                        <p>
                                            Deposit flat{' '}
                                            <span className="font-semibold tabular-nums">
                                                Rp 500.000
                                            </span>{' '}
                                            bersifat <em>refundable</em> penuh
                                            dan dikembalikan setelah unit Pocket
                                            WiFi dikembalikan dalam kondisi
                                            baik.
                                        </p>
                                    </div>
                                ) : isJavasim ? (
                                    <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700">
                                        <Truck
                                            className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
                                            aria-hidden="true"
                                        />
                                        <p>
                                            Kartu SIM fisik prabayar beli putus
                                            — bebas deposit dan tanpa
                                            pengembalian kartu. Dikirim H-1 atau
                                            diambil langsung di Booth Bandara
                                            Soekarno-Hatta 24 Jam.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50 p-3.5 text-xs leading-relaxed text-sky-900">
                                        <Zap
                                            className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
                                            aria-hidden="true"
                                        />
                                        <p>
                                            Tanpa ongkos kirim fisik. Kode QR
                                            aktivasi eSIM diterbitkan otomatis
                                            ke email dan halaman tracking segera
                                            setelah pembayaran terverifikasi.
                                        </p>
                                    </div>
                                )}

                                {/* Submit CTA */}
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-amber-300 to-amber-400 px-5 text-sm font-semibold text-[#0C1E35] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_8px_20px_-6px_rgba(245,158,11,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:from-amber-200 hover:to-amber-300 focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:outline-none disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-65"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2
                                                className="h-4 w-4 animate-spin"
                                                aria-hidden="true"
                                            />
                                            <span>
                                                Menyiapkan pembayaran...
                                            </span>
                                        </>
                                    ) : (
                                        <>
                                            <span>
                                                Buat Pesanan &amp; Lanjut Bayar
                                            </span>
                                            <ArrowRight
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                        </>
                                    )}
                                </button>

                                <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
                                    <ShieldCheck
                                        className="h-4 w-4 shrink-0 text-sky-700"
                                        aria-hidden="true"
                                    />
                                    <span>
                                        Total final diverifikasi
                                        server-to-server melalui DOKU Checkout.
                                    </span>
                                </p>
                            </div>
                        </Reveal>
                    </aside>
                </form>
            </section>
        </div>
    );
}

export default function StorefrontCheckout(props: CheckoutPageProps) {
    return (
        <GuestLayout>
            <Head title={`Checkout ${props.product.name}`} />
            <CheckoutContent {...props} />
        </GuestLayout>
    );
}

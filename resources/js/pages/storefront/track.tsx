import { Head, Link, router } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    History,
    Loader2,
    PackageSearch,
    ShieldCheck,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Reveal } from '@/components/storefront/reveal';
import GuestLayout from '@/layouts/guest-layout';
import { home } from '@/routes';
import { status as orderStatusApi } from '@/routes/api/v1/orders';
import { show as storefrontOrderShow } from '@/routes/storefront/orders';

const LAST_ORDER_STORAGE_KEY = 'javamifi_last_order';

interface StoredLastOrder {
    order_code: string;
    product_name: string;
    saved_at?: string;
}

function readStoredLastOrder(): StoredLastOrder | null {
    if (typeof window === 'undefined') {
        return null;
    }

    try {
        const raw = window.localStorage.getItem(LAST_ORDER_STORAGE_KEY);
        if (!raw) {
            return null;
        }

        const parsed: unknown = JSON.parse(raw);
        if (
            typeof parsed !== 'object' ||
            parsed === null ||
            !('order_code' in parsed) ||
            typeof parsed.order_code !== 'string'
        ) {
            return null;
        }

        const orderCode = parsed.order_code.trim();
        if (!orderCode) {
            return null;
        }

        const productName =
            'product_name' in parsed && typeof parsed.product_name === 'string'
                ? parsed.product_name.trim()
                : '';

        const savedAt =
            'saved_at' in parsed && typeof parsed.saved_at === 'string'
                ? parsed.saved_at
                : undefined;

        return {
            order_code: orderCode,
            product_name: productName,
            saved_at: savedAt,
        };
    } catch {
        return null;
    }
}

export default function StorefrontTrack() {
    const [orderCode, setOrderCode] = useState('');
    const [isChecking, setIsChecking] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [lastOrder, setLastOrder] = useState<StoredLastOrder | null>(null);

    useEffect(() => {
        setLastOrder(readStoredLastOrder());
    }, []);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const normalizedCode = orderCode.trim().toUpperCase();

        if (!normalizedCode) {
            setErrorMessage(
                'Masukkan kode pesanan Anda terlebih dahulu (contoh: JM-20261208-8F3A9C).',
            );

            return;
        }

        setIsChecking(true);
        setErrorMessage(null);

        try {
            const response = await fetch(orderStatusApi.url(normalizedCode), {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                },
            });

            if (response.ok) {
                router.visit(storefrontOrderShow.url(normalizedCode));

                return;
            }

            if (response.status === 404) {
                setErrorMessage(
                    'Kode pesanan tidak ditemukan. Pastikan format kode sesuai (contoh: JM-20261208-8F3A9C).',
                );

                return;
            }

            setErrorMessage(
                'Gagal memeriksa status pesanan saat ini. Silakan coba beberapa saat lagi.',
            );
        } catch {
            setErrorMessage(
                'Koneksi jaringan terganggu. Periksa koneksi internet Anda lalu coba lagi.',
            );
        } finally {
            setIsChecking(false);
        }
    };

    return (
        <GuestLayout>
            <Head title="Lacak Pesanan" />

            <section className="relative bg-slate-50 px-4 py-12 sm:px-6 sm:py-20">
                <div className="mx-auto max-w-lg">
                    <Reveal variant="up" delayMs={0}>
                        <div className="mb-5">
                            <Link
                                href={home()}
                                className="inline-flex items-center gap-2 rounded-xl text-sm font-medium text-slate-600 transition-colors hover:text-sky-700 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none"
                            >
                                <ArrowLeft
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                                <span>Kembali ke Katalog</span>
                            </Link>
                        </div>
                    </Reveal>

                    <Reveal variant="scale" delayMs={80}>
                        <div className="rounded-2xl border border-t-2 border-slate-200 border-t-amber-400 bg-white p-6 shadow-xs sm:p-8">
                            <div className="text-center">
                                <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0C1E35] text-amber-300">
                                    <PackageSearch
                                        className="h-6 w-6"
                                        aria-hidden="true"
                                    />
                                </div>

                                <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">
                                    Lacak Status Pesanan
                                </h1>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                    Masukkan kode pesanan yang dikirim saat
                                    checkout atau melalui email konfirmasi
                                    JavaMifi Connect.
                                </p>
                            </div>

                            {errorMessage && (
                                <div
                                    role="alert"
                                    className="mt-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700"
                                >
                                    <AlertCircle
                                        className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
                                        aria-hidden="true"
                                    />
                                    <p className="leading-relaxed">
                                        {errorMessage}
                                    </p>
                                </div>
                            )}

                            <form
                                onSubmit={handleSubmit}
                                className="mt-6 space-y-4"
                            >
                                <div>
                                    <label
                                        htmlFor="order_code"
                                        className="block text-sm font-medium text-slate-800"
                                    >
                                        Kode Pesanan
                                    </label>
                                    <input
                                        id="order_code"
                                        name="order_code"
                                        type="text"
                                        autoComplete="off"
                                        spellCheck={false}
                                        disabled={isChecking}
                                        value={orderCode}
                                        onChange={(e) => {
                                            setOrderCode(
                                                e.target.value.toUpperCase(),
                                            );
                                            if (errorMessage) {
                                                setErrorMessage(null);
                                            }
                                        }}
                                        placeholder="JM-20261208-8F3A9C"
                                        className="mt-1.5 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 font-mono text-sm font-semibold tracking-wider text-slate-900 uppercase tabular-nums placeholder:font-normal placeholder:text-slate-400 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-1 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-slate-50"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={isChecking}
                                    className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0C1E35] px-5 text-sm font-semibold text-white transition-colors hover:bg-sky-700 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-65"
                                >
                                    {isChecking ? (
                                        <>
                                            <Loader2
                                                className="h-4 w-4 animate-spin"
                                                aria-hidden="true"
                                            />
                                            <span>Memeriksa Pesanan...</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>Lacak Pesanan</span>
                                            <ArrowRight
                                                className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                                                aria-hidden="true"
                                            />
                                        </>
                                    )}
                                </button>
                            </form>

                            {lastOrder && (
                                <div className="mt-5 rounded-xl border border-sky-200 bg-sky-50/70 p-4">
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="min-w-0">
                                            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-800">
                                                <History
                                                    className="h-3.5 w-3.5 shrink-0 text-sky-700"
                                                    aria-hidden="true"
                                                />
                                                <span>
                                                    Pesanan terakhir dari
                                                    perangkat ini
                                                </span>
                                            </p>
                                            <p className="mt-1 font-mono text-sm font-semibold tracking-wide text-slate-900 tabular-nums">
                                                {lastOrder.order_code}
                                            </p>
                                            {lastOrder.product_name && (
                                                <p className="mt-0.5 truncate text-xs text-slate-600">
                                                    {lastOrder.product_name}
                                                </p>
                                            )}
                                        </div>

                                        <Link
                                            href={storefrontOrderShow.url(
                                                lastOrder.order_code,
                                            )}
                                            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-700 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        >
                                            <span>Lanjutkan / Pantau</span>
                                            <ArrowRight
                                                className="h-3.5 w-3.5"
                                                aria-hidden="true"
                                            />
                                        </Link>
                                    </div>
                                </div>
                            )}

                            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600">
                                <ShieldCheck
                                    className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
                                    aria-hidden="true"
                                />
                                <p>
                                    Demi privasi pelanggan, halaman status hanya
                                    menampilkan ringkasan pesanan dan E-Voucher
                                    tanpa mengekspos email, WhatsApp, atau
                                    alamat pengiriman.
                                </p>
                            </div>
                        </div>
                    </Reveal>
                </div>
            </section>
        </GuestLayout>
    );
}

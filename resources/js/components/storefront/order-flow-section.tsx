import {
    CheckCircle2,
    ChevronDown,
    ChevronRight,
    CreditCard,
    Globe,
    Headphones,
    Lock,
    QrCode,
    ShieldCheck,
    Zap,
} from 'lucide-react';
import { Reveal } from '@/components/storefront/reveal';
import { cn } from '@/lib/utils';

type StepId = 'select' | 'details' | 'payment' | 'fulfillment';

interface OrderFlowStep {
    id: StepId;
    step: string;
    title: string;
    description: string;
    position: 'up' | 'down';
    connector?: {
        gradientId: string;
        fromColor: string;
        toColor: string;
        direction: 'down-right' | 'up-right';
        mobileGradientClass: string;
        startDotClass: string;
        endDotClass: string;
        arrowColorClass: string;
    };
}

const ORDER_FLOW_STEPS: readonly OrderFlowStep[] = [
    {
        id: 'select',
        step: '01',
        title: 'Pilih Paket',
        description:
            'Pilih Pocket WiFi, Java eSIM, atau JavaSIM sesuai negara tujuan dan durasi perjalanan.',
        position: 'up',
        connector: {
            gradientId: 'flow-route-1',
            fromColor: '#009FE3',
            toColor: '#0284C7',
            direction: 'down-right',
            mobileGradientClass: 'from-[#009FE3] to-[#0284C7]',
            startDotClass: 'bg-[#009FE3]',
            endDotClass: 'bg-[#0284C7]',
            arrowColorClass: 'text-[#0284C7]',
        },
    },
    {
        id: 'details',
        step: '02',
        title: 'Isi Detail',
        description:
            'Lengkapi tanggal keberangkatan dan opsi pengambilan langsung lewat Guest Checkout.',
        position: 'down',
        connector: {
            gradientId: 'flow-route-2',
            fromColor: '#0284C7',
            toColor: '#F59E0B',
            direction: 'up-right',
            mobileGradientClass: 'from-[#0284C7] to-[#F59E0B]',
            startDotClass: 'bg-[#0284C7]',
            endDotClass: 'bg-[#F59E0B]',
            arrowColorClass: 'text-[#D97706]',
        },
    },
    {
        id: 'payment',
        step: '03',
        title: 'Bayar via DOKU',
        description:
            'Selesaikan transaksi secara aman melalui QRIS, Virtual Account, atau Kartu Kredit.',
        position: 'up',
        connector: {
            gradientId: 'flow-route-3',
            fromColor: '#F59E0B',
            toColor: '#0C1E35',
            direction: 'down-right',
            mobileGradientClass: 'from-[#F59E0B] to-[#0C1E35]',
            startDotClass: 'bg-[#F59E0B]',
            endDotClass: 'bg-[#0C1E35]',
            arrowColorClass: 'text-[#0C1E35]',
        },
    },
    {
        id: 'fulfillment',
        step: '04',
        title: 'Terima QR & Berangkat',
        description:
            'Kode QR eSIM atau kode pickup otomatis terkirim ke email dan halaman lacak pesanan.',
        position: 'down',
    },
];

const ECOSYSTEM_TRUST_HIGHLIGHTS = [
    {
        title: 'Ekosistem JavaConnect',
        description:
            'Pendampingan konektivitas global dari keberangkatan hingga kembali ke tanah air.',
        icon: ShieldCheck,
    },
    {
        title: 'Travel Consultants 24/7',
        description:
            'Tim dukungan pelanggan siaga 24 jam setiap hari sepanjang perjalanan Anda.',
        icon: Headphones,
    },
    {
        title: 'Guest Checkout Instan',
        description:
            'Tanpa perlu buat akun—pantau status pesanan langsung melalui tautan pelacakan.',
        icon: Zap,
    },
] as const;

function SelectPackagePreview() {
    return (
        <div className="relative flex h-[116px] flex-col items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-gradient-to-b from-[#F8FAFC] to-white">
            <svg
                viewBox="0 0 200 116"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
            >
                <circle
                    cx="100"
                    cy="48"
                    r="34"
                    stroke="#009FE3"
                    strokeOpacity="0.14"
                    strokeWidth="1"
                />
                <circle
                    cx="100"
                    cy="48"
                    r="54"
                    stroke="#009FE3"
                    strokeOpacity="0.08"
                    strokeWidth="1"
                />
            </svg>

            <span className="relative inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#0284C7] shadow-xs ring-1 ring-sky-100">
                <Globe className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="relative mt-2.5 text-[11px] font-medium text-slate-500 tabular-nums">
                200+ Negara
            </span>
        </div>
    );
}

function GuestDetailsPreview() {
    return (
        <div className="relative flex h-[116px] flex-col items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-gradient-to-b from-[#F8FAFC] to-white">
            <div className="w-36 rounded-xl bg-white px-3 py-2.5 shadow-xs ring-1 ring-slate-200/75">
                <div className="flex items-center justify-between gap-2">
                    <span className="h-1.5 w-16 rounded-full bg-slate-200" />
                    <CheckCircle2
                        className="h-3.5 w-3.5 shrink-0 text-emerald-500"
                        aria-hidden="true"
                    />
                </div>
                <span className="mt-2 block h-1.5 w-24 rounded-full bg-sky-100" />
            </div>

            <span className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                />
                Tanpa Akun
            </span>
        </div>
    );
}

function DokuPaymentPreview() {
    return (
        <div className="relative flex h-[116px] flex-col items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-gradient-to-b from-[#F8FAFC] to-white">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'radial-gradient(circle at 50% 42%, rgba(245, 158, 11, 0.08), transparent 64%)',
                }}
            />

            <span className="relative inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#0C1E35] shadow-xs ring-1 ring-amber-200/80">
                <CreditCard className="h-5 w-5" aria-hidden="true" />
                <span
                    aria-hidden="true"
                    className="absolute -top-1 -right-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-2 ring-white"
                >
                    <Lock className="h-2.5 w-2.5" />
                </span>
            </span>

            <span className="relative mt-2.5 text-[11px] font-medium text-slate-500">
                DOKU Terverifikasi
            </span>
        </div>
    );
}

function FulfillmentPreview() {
    return (
        <div className="relative flex h-[116px] flex-col items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-gradient-to-b from-[#F8FAFC] to-white">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0C1E35] text-[#FFE600] shadow-sm shadow-[#0C1E35]/15">
                <QrCode className="h-5 w-5" aria-hidden="true" />
            </span>

            <span className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 tabular-nums">
                <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                />
                Instan &lt; 1 Menit
            </span>
        </div>
    );
}

function renderStepPreview(id: StepId) {
    if (id === 'select') {
        return <SelectPackagePreview />;
    }

    if (id === 'details') {
        return <GuestDetailsPreview />;
    }

    if (id === 'payment') {
        return <DokuPaymentPreview />;
    }

    return <FulfillmentPreview />;
}

interface DesktopCurvedConnectorProps {
    connector: NonNullable<OrderFlowStep['connector']>;
}

function DesktopCurvedConnector({ connector }: DesktopCurvedConnectorProps) {
    const isDownRight = connector.direction === 'down-right';

    return (
        <div
            aria-hidden="true"
            className={cn(
                'pointer-events-none absolute left-1/2 z-20 hidden h-16 lg:-right-9 lg:block xl:-right-12',
                isDownRight ? 'top-full' : 'bottom-full',
            )}
        >
            <svg
                viewBox="0 0 180 64"
                fill="none"
                preserveAspectRatio="none"
                className="h-full w-full overflow-visible"
            >
                <defs>
                    <linearGradient
                        id={connector.gradientId}
                        x1="0%"
                        y1={isDownRight ? '0%' : '100%'}
                        x2="100%"
                        y2={isDownRight ? '100%' : '0%'}
                    >
                        <stop offset="0%" stopColor={connector.fromColor} />
                        <stop offset="100%" stopColor={connector.toColor} />
                    </linearGradient>
                </defs>

                {/* Soft luminous outer track */}
                <path
                    d={
                        isDownRight
                            ? 'M 0 0 L 0 36 Q 0 64 28 64 L 180 64'
                            : 'M 0 64 L 0 28 Q 0 0 28 0 L 180 0'
                    }
                    stroke={`url(#${connector.gradientId})`}
                    strokeOpacity="0.18"
                    strokeWidth="12"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                />

                {/* Core brand gradient conduit */}
                <path
                    d={
                        isDownRight
                            ? 'M 0 0 L 0 36 Q 0 64 28 64 L 180 64'
                            : 'M 0 64 L 0 28 Q 0 0 28 0 L 180 0'
                    }
                    stroke={`url(#${connector.gradientId})`}
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                />

                {/* Crisp inner light-fiber sheen */}
                <path
                    d={
                        isDownRight
                            ? 'M 0 0 L 0 36 Q 0 64 28 64 L 180 64'
                            : 'M 0 64 L 0 28 Q 0 0 28 0 L 180 0'
                    }
                    stroke="#FFFFFF"
                    strokeOpacity="0.65"
                    strokeWidth="1.4"
                    strokeDasharray="6 10"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    className="animate-flight-dash"
                />
            </svg>

            {/* Start socket port on exiting card edge */}
            <span
                className={cn(
                    'absolute -left-1.5 h-3 w-3 rounded-full border-2 border-white shadow-xs',
                    isDownRight ? '-top-1.5' : '-bottom-1.5',
                    connector.startDotClass,
                )}
            />

            {/* Directional micro chevron docked cleanly before next card */}
            <span
                className={cn(
                    'absolute right-2.5 flex h-5 w-5 items-center justify-center rounded-full border border-slate-200/90 bg-white shadow-xs',
                    isDownRight ? '-bottom-2.5' : '-top-2.5',
                    connector.arrowColorClass,
                )}
            >
                <ChevronRight className="h-3 w-3" />
            </span>

            {/* End socket port on entering card edge */}
            <span
                className={cn(
                    'absolute -right-1.5 h-3 w-3 rounded-full border-2 border-white shadow-xs',
                    isDownRight ? '-bottom-1.5' : '-top-1.5',
                    connector.endDotClass,
                )}
            />
        </div>
    );
}

interface MobileVerticalConnectorProps {
    connector: NonNullable<OrderFlowStep['connector']>;
}

function MobileVerticalConnector({ connector }: MobileVerticalConnectorProps) {
    return (
        <div
            aria-hidden="true"
            className="relative mx-auto flex h-11 w-6 flex-col items-center justify-center lg:hidden"
        >
            <span
                className={cn(
                    'absolute -top-1.5 z-10 h-3 w-3 rounded-full border-2 border-white shadow-xs',
                    connector.startDotClass,
                )}
            />
            <span
                className={cn(
                    'h-full w-1 bg-gradient-to-b',
                    connector.mobileGradientClass,
                )}
            />
            <span
                className={cn(
                    'absolute z-10 flex h-5 w-5 items-center justify-center rounded-full border border-slate-200/90 bg-white shadow-xs',
                    connector.arrowColorClass,
                )}
            >
                <ChevronDown className="h-3 w-3" />
            </span>
            <span
                className={cn(
                    'absolute -bottom-1.5 z-10 h-3 w-3 rounded-full border-2 border-white shadow-xs',
                    connector.endDotClass,
                )}
            />
        </div>
    );
}

export function OrderFlowSection() {
    return (
        <section
            id="cara-kerja"
            className="relative scroll-mt-20 overflow-x-clip border-t border-slate-200/70 bg-[#F8FAFC] py-16 sm:py-24"
        >
            {/* Subtle architectural grid background fading gently at edges */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                    backgroundImage:
                        'linear-gradient(to right, rgba(15, 23, 42, 0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.045) 1px, transparent 1px)',
                    backgroundSize: '48px 48px',
                    maskImage:
                        'radial-gradient(ellipse 85% 75% at 50% 42%, #000 50%, transparent 100%)',
                    WebkitMaskImage:
                        'radial-gradient(ellipse 85% 75% at 50% 42%, #000 50%, transparent 100%)',
                }}
            />

            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <Reveal variant="up">
                    <div className="mx-auto max-w-2xl text-center">
                        <div className="inline-flex items-center gap-3">
                            <span
                                aria-hidden="true"
                                className="h-px w-7 bg-[#009FE3]"
                            />
                            <p className="text-xs font-semibold tracking-wider text-[#0369A1] uppercase">
                                ALUR PEMESANAN
                            </p>
                            <span
                                aria-hidden="true"
                                className="h-px w-7 bg-[#009FE3]"
                            />
                        </div>
                        <h2 className="mt-3 font-display text-2xl leading-tight font-bold tracking-tight text-[#0F172A] sm:text-3xl lg:text-[34px]">
                            Proses Pemesanan Mudah,{' '}
                            <br className="hidden sm:inline" />
                            Terkoneksi Setiap Langkah
                        </h2>
                        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
                            Dari pemilihan paket hingga QR eSIM atau kode pickup
                            diterima—seluruh proses berjalan otomatis tanpa
                            perlu membuat akun.
                        </p>
                    </div>
                </Reveal>

                <ol className="mx-auto mt-14 grid max-w-md grid-cols-1 sm:mt-16 lg:max-w-none lg:grid-cols-4 lg:items-start lg:gap-9 xl:gap-12">
                    {ORDER_FLOW_STEPS.map((item, index) => {
                        const stackZClasses = [
                            'lg:z-30',
                            'lg:z-20',
                            'lg:z-10',
                            'lg:z-0',
                        ] as const;

                        return (
                            <li
                                key={item.id}
                                className={cn(
                                    'relative',
                                    stackZClasses[index],
                                    item.position === 'down' && 'lg:mt-28',
                                )}
                            >
                                <Reveal variant="up" delayMs={index * 90}>
                                    <div className="relative">
                                        <article className="relative z-10 flex flex-col rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_18px_38px_-20px_rgba(12,30,53,0.16)] transition-all duration-300 hover:border-sky-200 hover:shadow-[0_22px_44px_-18px_rgba(2,132,199,0.2)] lg:min-h-[256px]">
                                            {renderStepPreview(item.id)}

                                            <div className="mt-4 flex flex-1 flex-col">
                                                <h3 className="flex items-center gap-2 font-display text-sm font-bold tracking-tight text-[#0F172A] sm:text-[15px]">
                                                    <span className="font-mono text-xs font-semibold text-[#0284C7] tabular-nums">
                                                        {item.step}
                                                    </span>
                                                    <span
                                                        aria-hidden="true"
                                                        className="text-slate-300"
                                                    >
                                                        |
                                                    </span>
                                                    <span>{item.title}</span>
                                                </h3>
                                                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                                    {item.description}
                                                </p>
                                            </div>
                                        </article>

                                        {item.connector && (
                                            <DesktopCurvedConnector
                                                connector={item.connector}
                                            />
                                        )}
                                    </div>
                                </Reveal>

                                {item.connector && (
                                    <MobileVerticalConnector
                                        connector={item.connector}
                                    />
                                )}
                            </li>
                        );
                    })}
                </ol>

                {/* Minimalist Ecosystem Trust Bar (Copywriting Only - Out of Scope Compliant) */}
                <Reveal variant="scale" delayMs={140}>
                    <div className="mt-16 border-t border-slate-200/80 pt-10 lg:mt-20">
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-8 lg:gap-12">
                            {ECOSYSTEM_TRUST_HIGHLIGHTS.map((highlight) => {
                                const HighlightIcon = highlight.icon;

                                return (
                                    <div
                                        key={highlight.title}
                                        className="flex items-start gap-3.5"
                                    >
                                        <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#0284C7] ring-1 ring-slate-200/80">
                                            <HighlightIcon
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <div className="min-w-0">
                                            <h3 className="text-sm font-semibold text-[#0F172A] tabular-nums">
                                                {highlight.title}
                                            </h3>
                                            <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                                {highlight.description}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}

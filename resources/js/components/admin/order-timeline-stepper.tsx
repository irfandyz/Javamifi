import {
    AlertCircle,
    Check,
    Clock,
    FileCheck2,
    PackageCheck,
    Workflow,
    X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { FulfillmentStatus, PaymentStatus } from '@/types/storefront';

export interface OrderTimelineStepperProps {
    paymentStatus: PaymentStatus;
    fulfillmentStatus: FulfillmentStatus;
    fulfillmentCode: string | null;
    className?: string;
}

type StepTone = 'emerald' | 'amber' | 'rose' | 'slate';

interface TimelineStep {
    key: string;
    title: string;
    caption: string;
    tone: StepTone;
    icon: typeof Check;
}

const TONE_STYLES: Record<
    StepTone,
    {
        circle: string;
        title: string;
        caption: string;
        connector: string;
    }
> = {
    emerald: {
        circle: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        title: 'text-slate-900',
        caption: 'text-emerald-700',
        connector: 'bg-emerald-400',
    },
    amber: {
        circle: 'border-amber-200 bg-amber-50 text-amber-700',
        title: 'text-slate-900',
        caption: 'text-amber-700',
        connector: 'bg-amber-300',
    },
    rose: {
        circle: 'border-rose-200 bg-rose-50 text-rose-700',
        title: 'text-slate-900',
        caption: 'text-rose-700',
        connector: 'bg-rose-300',
    },
    slate: {
        circle: 'border-slate-200 bg-white text-slate-400',
        title: 'text-slate-500',
        caption: 'text-slate-400',
        connector: 'bg-slate-200',
    },
};

function resolvePaymentStep(paymentStatus: PaymentStatus): TimelineStep {
    if (paymentStatus === 'PAID') {
        return {
            key: 'payment',
            title: 'Pembayaran DOKU',
            caption: 'Terbayar (PAID)',
            tone: 'emerald',
            icon: Check,
        };
    }

    if (paymentStatus === 'PENDING') {
        return {
            key: 'payment',
            title: 'Pembayaran DOKU',
            caption: 'Menunggu Bayar',
            tone: 'amber',
            icon: Clock,
        };
    }

    return {
        key: 'payment',
        title: 'Pembayaran DOKU',
        caption: paymentStatus === 'EXPIRED' ? 'Kedaluwarsa' : 'Gagal',
        tone: 'rose',
        icon: X,
    };
}

function resolveAutomationStep(
    fulfillmentStatus: FulfillmentStatus,
): TimelineStep {
    if (fulfillmentStatus === 'FULFILLED') {
        return {
            key: 'automation',
            title: 'Otomatisasi n8n',
            caption: 'Berhasil Dikirim',
            tone: 'emerald',
            icon: Check,
        };
    }

    if (fulfillmentStatus === 'PROCESSING') {
        return {
            key: 'automation',
            title: 'Otomatisasi n8n',
            caption: 'Sedang Diproses',
            tone: 'amber',
            icon: Workflow,
        };
    }

    if (fulfillmentStatus === 'FAILED') {
        return {
            key: 'automation',
            title: 'Otomatisasi n8n',
            caption: 'Perlu Retry',
            tone: 'rose',
            icon: AlertCircle,
        };
    }

    return {
        key: 'automation',
        title: 'Otomatisasi n8n',
        caption: 'Menunggu Antrean',
        tone: 'slate',
        icon: Workflow,
    };
}

function resolveCompletedStep(
    fulfillmentStatus: FulfillmentStatus,
    fulfillmentCode: string | null,
): TimelineStep {
    const hasFulfillmentCode = Boolean(fulfillmentCode?.trim());

    if (fulfillmentStatus === 'FULFILLED' && hasFulfillmentCode) {
        return {
            key: 'completed',
            title: 'Selesai / Fulfilled',
            caption: 'Kode Tersedia',
            tone: 'emerald',
            icon: PackageCheck,
        };
    }

    if (fulfillmentStatus === 'FULFILLED' && !hasFulfillmentCode) {
        return {
            key: 'completed',
            title: 'Selesai / Fulfilled',
            caption: 'Kode Belum Terisi',
            tone: 'amber',
            icon: AlertCircle,
        };
    }

    return {
        key: 'completed',
        title: 'Selesai / Fulfilled',
        caption: 'Belum Selesai',
        tone: 'slate',
        icon: PackageCheck,
    };
}

export function OrderTimelineStepper({
    paymentStatus,
    fulfillmentStatus,
    fulfillmentCode,
    className,
}: OrderTimelineStepperProps) {
    const steps: TimelineStep[] = [
        {
            key: 'created',
            title: 'Order Dibuat',
            caption: 'Tercatat di Sistem',
            tone: 'emerald',
            icon: FileCheck2,
        },
        resolvePaymentStep(paymentStatus),
        resolveAutomationStep(fulfillmentStatus),
        resolveCompletedStep(fulfillmentStatus, fulfillmentCode),
    ];

    return (
        <div
            aria-label="Alur status pesanan"
            className={cn(
                'rounded-2xl border border-slate-200 bg-slate-50/70 p-4',
                className,
            )}
        >
            <ol className="grid grid-cols-1 gap-4 sm:grid-cols-4 sm:gap-2">
                {steps.map((step, index) => {
                    const styles = TONE_STYLES[step.tone];
                    const Icon = step.icon;
                    const isLast = index === steps.length - 1;
                    const nextStep = !isLast ? steps[index + 1] : null;
                    const connectorTone =
                        step.tone === 'emerald' &&
                        nextStep &&
                        nextStep.tone !== 'slate'
                            ? TONE_STYLES[nextStep.tone].connector
                            : 'bg-slate-200';

                    return (
                        <li
                            key={step.key}
                            className="relative flex items-start gap-3 sm:flex-col sm:items-center sm:gap-2 sm:text-center"
                        >
                            {!isLast && (
                                <span
                                    aria-hidden="true"
                                    className={cn(
                                        'pointer-events-none hidden h-0.5 sm:absolute sm:top-4 sm:left-[calc(50%+1.25rem)] sm:block sm:w-[calc(100%-2rem)]',
                                        connectorTone,
                                    )}
                                />
                            )}

                            <span
                                className={cn(
                                    'relative z-10 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border',
                                    styles.circle,
                                )}
                            >
                                <Icon
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </span>

                            <div className="min-w-0">
                                <p
                                    className={cn(
                                        'text-xs font-semibold leading-tight',
                                        styles.title,
                                    )}
                                >
                                    {step.title}
                                </p>
                                <p
                                    className={cn(
                                        'mt-0.5 text-[11px] font-medium leading-tight',
                                        styles.caption,
                                    )}
                                >
                                    {step.caption}
                                </p>
                            </div>
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}

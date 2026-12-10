import { AlertCircle, CheckCircle2, Clock, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { FulfillmentStatus, PaymentStatus } from '@/types/storefront';

export type OrderBadgeStatus = PaymentStatus | FulfillmentStatus;

interface StatusBadgeProps {
    status: OrderBadgeStatus;
    label?: string;
    className?: string;
}

const STATUS_CONFIG: Record<
    OrderBadgeStatus,
    {
        classes: string;
        icon: typeof CheckCircle2;
        spin?: boolean;
    }
> = {
    PAID: {
        classes: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        icon: CheckCircle2,
    },
    FULFILLED: {
        classes: 'border-emerald-200 bg-emerald-50 text-emerald-700',
        icon: CheckCircle2,
    },
    PENDING: {
        classes: 'border-amber-200 bg-amber-50 text-amber-700',
        icon: Clock,
    },
    WAITING: {
        classes: 'border-amber-200 bg-amber-50 text-amber-700',
        icon: Clock,
    },
    PROCESSING: {
        classes: 'border-amber-200 bg-amber-50 text-amber-700',
        icon: Loader2,
        spin: true,
    },
    EXPIRED: {
        classes: 'border-rose-200 bg-rose-50 text-rose-700',
        icon: AlertCircle,
    },
    FAILED: {
        classes: 'border-rose-200 bg-rose-50 text-rose-700',
        icon: AlertCircle,
    },
};

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
    const config = STATUS_CONFIG[status];
    const Icon = config.icon;

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide uppercase',
                config.classes,
                className,
            )}
        >
            <Icon
                className={cn(
                    'h-3.5 w-3.5 shrink-0',
                    config.spin && 'animate-spin',
                )}
                aria-hidden="true"
            />
            <span>{label ?? status}</span>
        </span>
    );
}

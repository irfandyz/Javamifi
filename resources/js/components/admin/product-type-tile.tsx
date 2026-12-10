import { Cpu, Smartphone, Wifi } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ProductType } from '@/types/storefront';

export interface ProductTypeTileProps {
    type: ProductType;
    className?: string;
}

const TILE_CONFIG: Record<
    ProductType,
    {
        label: string;
        containerClass: string;
        icon: typeof Smartphone;
    }
> = {
    esim: {
        label: 'Java eSIM',
        containerClass: 'bg-sky-50 text-sky-700 border-sky-200',
        icon: Smartphone,
    },
    pocket_wifi: {
        label: 'Pocket WiFi',
        containerClass: 'bg-[#0C1E35] text-amber-300 border-[#0C1E35]',
        icon: Wifi,
    },
    javasim: {
        label: 'JavaSIM',
        containerClass: 'bg-amber-50 text-amber-800 border-amber-200',
        icon: Cpu,
    },
};

export function ProductTypeTile({ type, className }: ProductTypeTileProps) {
    const config = TILE_CONFIG[type];
    const Icon = config.icon;

    return (
        <span
            title={config.label}
            className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border',
                config.containerClass,
                className,
            )}
        >
            <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
    );
}

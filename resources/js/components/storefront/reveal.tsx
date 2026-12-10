import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type RevealVariant = 'up' | 'left' | 'right' | 'scale';

interface RevealProps {
    children: ReactNode;
    variant?: RevealVariant;
    delayMs?: number;
    className?: string;
}

const VARIANT_CLASSES: Record<
    RevealVariant,
    { hidden: string; visible: string }
> = {
    up: {
        hidden: 'translate-y-6 opacity-0',
        visible: 'translate-y-0 opacity-100',
    },
    left: {
        hidden: '-translate-x-6 opacity-0',
        visible: 'translate-x-0 opacity-100',
    },
    right: {
        hidden: 'translate-x-6 opacity-0',
        visible: 'translate-x-0 opacity-100',
    },
    scale: {
        hidden: 'scale-[0.97] translate-y-3 opacity-0',
        visible: 'scale-100 translate-y-0 opacity-100',
    },
};

function prefersReducedMotion(): boolean {
    if (typeof window === 'undefined' || !window.matchMedia) {
        return false;
    }

    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function Reveal({
    children,
    variant = 'up',
    delayMs = 0,
    className,
}: RevealProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [reducedMotion, setReducedMotion] = useState<boolean>(false);
    const [isVisible, setIsVisible] = useState<boolean>(false);
    const variantClasses = VARIANT_CLASSES[variant];

    useEffect(() => {
        if (isVisible) {
            return;
        }

        if (
            prefersReducedMotion() ||
            typeof IntersectionObserver === 'undefined'
        ) {
            const rafId = window.requestAnimationFrame(() => {
                setReducedMotion(prefersReducedMotion());
                setIsVisible(true);
            });

            return () => {
                window.cancelAnimationFrame(rafId);
            };
        }

        const element = containerRef.current;

        if (!element) {
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                const entry = entries[0];

                if (entry?.isIntersecting) {
                    setIsVisible(true);
                    observer.disconnect();
                }
            },
            {
                threshold: 0.1,
                rootMargin: '0px 0px -60px 0px',
            },
        );

        observer.observe(element);

        return () => {
            observer.disconnect();
        };
    }, [isVisible]);

    return (
        <div
            ref={containerRef}
            style={
                !reducedMotion && delayMs > 0
                    ? { transitionDelay: `${delayMs}ms` }
                    : undefined
            }
            className={cn(
                'transition-all duration-[650ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:translate-x-0 motion-reduce:translate-y-0 motion-reduce:scale-100 motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:transition-none',
                isVisible ? variantClasses.visible : variantClasses.hidden,
                className,
            )}
        >
            {children}
        </div>
    );
}

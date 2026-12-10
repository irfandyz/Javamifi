import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface RevealProps {
    children: ReactNode;
    delayMs?: number;
    className?: string;
}

function prefersReducedMotion(): boolean {
    if (typeof window === 'undefined' || !window.matchMedia) {
        return false;
    }

    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function Reveal({ children, delayMs = 0, className }: RevealProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [reducedMotion] = useState<boolean>(() => prefersReducedMotion());
    const [isVisible, setIsVisible] = useState<boolean>(
        () => reducedMotion || typeof IntersectionObserver === 'undefined',
    );

    useEffect(() => {
        if (isVisible) {
            return;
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
                threshold: 0.12,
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
                'transition-all duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transform-none motion-reduce:transition-none',
                isVisible
                    ? 'translate-y-0 opacity-100'
                    : 'translate-y-5 opacity-0',
                className,
            )}
        >
            {children}
        </div>
    );
}

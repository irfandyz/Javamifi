import { useEffect, useRef, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CategoryHighlightItem {
    readonly label: string;
    readonly value: string;
    readonly description: string;
    readonly icon: LucideIcon;
}

/**
 * Applies smooth scroll-linked vertical parallax via requestAnimationFrame,
 * automatically disabled when the user prefers reduced motion.
 */
export function useHeroParallax(factor = 0.06, maxOffsetPx = 20) {
    const elementRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (
            typeof window === 'undefined' ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return;
        }

        let rafId: number | null = null;

        const update = () => {
            rafId = null;

            if (!elementRef.current) {
                return;
            }

            const scrollY = Math.max(0, window.scrollY);
            const rawOffset = scrollY * factor;
            const offset =
                factor >= 0
                    ? Math.min(maxOffsetPx, rawOffset)
                    : Math.max(-maxOffsetPx, rawOffset);

            elementRef.current.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        };

        const handleScroll = () => {
            if (rafId === null) {
                rafId = window.requestAnimationFrame(update);
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        update();

        return () => {
            window.removeEventListener('scroll', handleScroll);

            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
            }
        };
    }, [factor, maxOffsetPx]);

    return elementRef;
}

export function CategoryHeroBackdrop() {
    const parallaxRef = useHeroParallax(0.06, 20);

    return (
        <>
            {/* Radial Ocean Sky Glow */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'radial-gradient(62% 72% at 82% 24%, rgba(14, 165, 233, 0.16) 0%, rgba(14, 165, 233, 0) 68%)',
                }}
            />

            {/* Layer 1 Parallax: Latitude Meridians & Animated Flight Arcs */}
            <div
                ref={parallaxRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 will-change-transform"
            >
                <svg
                    viewBox="0 0 1280 540"
                    fill="none"
                    preserveAspectRatio="xMidYMid slice"
                    className="h-full w-full"
                >
                    {/* Subtle Latitude & Meridian Hairlines */}
                    <g stroke="#BAE6FD" strokeOpacity="0.06" strokeWidth="1">
                        <line x1="0" y1="120" x2="1280" y2="120" />
                        <line x1="0" y1="260" x2="1280" y2="260" />
                        <line x1="0" y1="400" x2="1280" y2="400" />
                        <line x1="340" y1="0" x2="340" y2="540" />
                        <line x1="940" y1="0" x2="940" y2="540" />
                    </g>

                    {/* Base Faint Flight Trajectories */}
                    <path
                        d="M -60 410 C 240 180, 660 120, 1340 240"
                        stroke="#BAE6FD"
                        strokeOpacity="0.14"
                        strokeWidth="1.2"
                    />
                    <path
                        d="M 140 40 C 460 280, 860 320, 1260 80"
                        stroke="#BAE6FD"
                        strokeOpacity="0.12"
                        strokeWidth="1"
                    />

                    {/* Animated Flight Dash Arcs */}
                    <path
                        d="M -60 410 C 240 180, 660 120, 1340 240"
                        stroke="#7DD3FC"
                        strokeOpacity="0.28"
                        strokeWidth="1.5"
                        strokeDasharray="6 8"
                        className="animate-flight-dash"
                    />
                    <path
                        d="M 140 40 C 460 280, 860 320, 1260 80"
                        stroke="#FBBF24"
                        strokeOpacity="0.24"
                        strokeWidth="1.4"
                        strokeDasharray="5 9"
                        className="animate-flight-dash"
                        style={{ animationDelay: '-6s' }}
                    />

                    {/* Subtle Route Beacon Nodes */}
                    <g>
                        <circle
                            cx="960"
                            cy="176"
                            r="9"
                            fill="#FBBF24"
                            fillOpacity="0.24"
                            className="animate-beacon-pulse"
                        />
                        <circle
                            cx="960"
                            cy="176"
                            r="3.5"
                            fill="#FBBF24"
                            fillOpacity="0.8"
                        />
                    </g>
                    <g>
                        <circle
                            cx="420"
                            cy="218"
                            r="7"
                            fill="#7DD3FC"
                            fillOpacity="0.2"
                            className="animate-beacon-pulse"
                            style={{ animationDelay: '-1.8s' }}
                        />
                        <circle
                            cx="420"
                            cy="218"
                            r="3"
                            fill="#BAE6FD"
                            fillOpacity="0.65"
                        />
                    </g>
                </svg>
            </div>
        </>
    );
}

export function CategoryHeroWave() {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className="pointer-events-none absolute right-0 -bottom-px left-0 h-14 w-full fill-current text-white sm:h-20 lg:h-24"
        >
            <path d="M0,24 C360,112 1080,112 1440,24 L1440,120 L0,120 Z" />
        </svg>
    );
}

export function CategoryShowcaseParallax({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    const parallaxRef = useHeroParallax(-0.025, 10);

    return (
        <div
            ref={parallaxRef}
            className={cn('will-change-transform', className)}
        >
            {children}
        </div>
    );
}

export function CategoryBridgeCard({
    highlights,
}: {
    highlights: readonly CategoryHighlightItem[];
}) {
    return (
        <div className="flow-root overflow-x-clip bg-white">
            <div className="relative z-20 mx-auto -mt-12 max-w-5xl px-4 sm:-mt-16 sm:px-6 lg:px-8">
                <div
                    className="animate-hero-enter grid grid-cols-1 divide-y divide-slate-200 rounded-2xl border border-t-2 border-slate-200 border-t-amber-400 bg-white shadow-xl shadow-slate-900/10 sm:grid-cols-3 sm:divide-x sm:divide-y-0"
                    style={{ animationDelay: '220ms' }}
                >
                    {highlights.map((metric) => {
                        const Icon = metric.icon;

                        return (
                            <div
                                key={metric.label}
                                className="px-6 py-5 transition-colors first:rounded-t-2xl last:rounded-b-2xl hover:bg-slate-50/70 sm:px-7 sm:py-6 sm:first:rounded-l-2xl sm:first:rounded-tr-none sm:last:rounded-r-2xl sm:last:rounded-bl-none"
                            >
                                <div className="flex items-center gap-2">
                                    <Icon
                                        className="h-4 w-4 shrink-0 text-sky-700"
                                        aria-hidden="true"
                                    />
                                    <span className="text-[11px] font-semibold tracking-wider text-sky-700 uppercase">
                                        {metric.label}
                                    </span>
                                </div>
                                <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-2xl">
                                    {metric.value}
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                                    {metric.description}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

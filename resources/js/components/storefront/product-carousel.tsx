import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type KeyboardEvent,
    type TouchEvent,
    type TransitionEvent,
} from 'react';
import { ProductCard } from '@/components/storefront/product-card';
import { cn } from '@/lib/utils';
import type { ProductItem } from '@/types/storefront';

interface ProductCarouselProps {
    products: ProductItem[];
    className?: string;
}

interface CarouselMetrics {
    stageWidth: number;
    slideWidth: number;
    gap: number;
}

const SWIPE_THRESHOLD_PX = 45;

function formatCounter(value: number): string {
    return String(value).padStart(2, '0');
}

export function ProductCarousel({ products, className }: ProductCarouselProps) {
    const total = products.length;
    const isCircular = total >= 2;
    const productsKey = products.map((product) => product.id).join(',');

    const [prevProductsKey, setPrevProductsKey] = useState(productsKey);
    const [virtualIndex, setVirtualIndex] = useState(() =>
        total >= 2 ? total : 0,
    );
    const [isTransitionEnabled, setIsTransitionEnabled] = useState(true);

    if (prevProductsKey !== productsKey) {
        setPrevProductsKey(productsKey);
        setVirtualIndex(total >= 2 ? total : 0);
        setIsTransitionEnabled(false);
    }

    const safeVirtualIndex =
        total === 0
            ? 0
            : isCircular
              ? Math.min(Math.max(virtualIndex, 0), total * 3 - 1)
              : 0;
    const realActiveIndex =
        total === 0 ? 0 : ((safeVirtualIndex % total) + total) % total;

    const stageRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const firstSlideRef = useRef<HTMLDivElement>(null);
    const touchStartRef = useRef<{ x: number; y: number } | null>(null);

    const [metrics, setMetrics] = useState<CarouselMetrics | null>(null);

    useEffect(() => {
        if (isTransitionEnabled) {
            return;
        }

        let innerRaf = 0;
        const outerRaf = window.requestAnimationFrame(() => {
            innerRaf = window.requestAnimationFrame(() => {
                setIsTransitionEnabled(true);
            });
        });

        return () => {
            window.cancelAnimationFrame(outerRaf);

            if (innerRaf !== 0) {
                window.cancelAnimationFrame(innerRaf);
            }
        };
    }, [isTransitionEnabled]);

    useEffect(() => {
        if (!isCircular) {
            return;
        }

        const stageEl = stageRef.current;
        const trackEl = trackRef.current;
        const firstSlideEl = firstSlideRef.current;

        if (!stageEl || !trackEl || !firstSlideEl) {
            return;
        }

        const measure = () => {
            const stageWidth = stageEl.clientWidth;
            const slideWidth = firstSlideEl.offsetWidth;
            const computedTrack = window.getComputedStyle(trackEl);
            const rawGap = computedTrack.columnGap || computedTrack.gap || '0';
            const parsedGap = Number.parseFloat(rawGap);
            const gap = Number.isFinite(parsedGap) ? parsedGap : 0;

            if (stageWidth > 0 && slideWidth > 0) {
                setMetrics((prev) => {
                    if (
                        prev &&
                        prev.stageWidth === stageWidth &&
                        prev.slideWidth === slideWidth &&
                        prev.gap === gap
                    ) {
                        return prev;
                    }

                    return { stageWidth, slideWidth, gap };
                });
            }
        };

        measure();

        if (typeof ResizeObserver === 'undefined') {
            window.addEventListener('resize', measure);

            return () => {
                window.removeEventListener('resize', measure);
            };
        }

        const observer = new ResizeObserver(() => {
            measure();
        });

        observer.observe(stageEl);
        observer.observe(firstSlideEl);

        return () => {
            observer.disconnect();
        };
    }, [isCircular, productsKey]);

    const navigateToVirtualIndex = useCallback(
        (targetIndex: number) => {
            if (!isCircular) {
                return;
            }

            const clamped = Math.min(Math.max(targetIndex, 0), total * 3 - 1);
            const prefersReducedMotion =
                typeof window !== 'undefined' &&
                window.matchMedia('(prefers-reduced-motion: reduce)').matches;

            if (prefersReducedMotion || metrics === null) {
                const normalizedRealIndex = ((clamped % total) + total) % total;
                setIsTransitionEnabled(false);
                setVirtualIndex(total + normalizedRealIndex);

                return;
            }

            setIsTransitionEnabled(true);
            setVirtualIndex(clamped);
        },
        [isCircular, total, metrics],
    );

    const goToPrev = useCallback(() => {
        navigateToVirtualIndex(safeVirtualIndex - 1);
    }, [navigateToVirtualIndex, safeVirtualIndex]);

    const goToNext = useCallback(() => {
        navigateToVirtualIndex(safeVirtualIndex + 1);
    }, [navigateToVirtualIndex, safeVirtualIndex]);

    const handleTrackTransitionEnd = (
        event: TransitionEvent<HTMLDivElement>,
    ) => {
        if (
            event.target !== event.currentTarget ||
            event.propertyName !== 'transform' ||
            !isCircular
        ) {
            return;
        }

        if (safeVirtualIndex < total || safeVirtualIndex >= total * 2) {
            const normalizedRealIndex =
                ((safeVirtualIndex % total) + total) % total;
            setIsTransitionEnabled(false);
            setVirtualIndex(total + normalizedRealIndex);
        }
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (!isCircular) {
            return;
        }

        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            goToPrev();
        } else if (event.key === 'ArrowRight') {
            event.preventDefault();
            goToNext();
        }
    };

    const handleTouchStart = (event: TouchEvent<HTMLDivElement>) => {
        if (!isCircular) {
            return;
        }

        const touch = event.touches[0];

        if (!touch) {
            return;
        }

        touchStartRef.current = {
            x: touch.clientX,
            y: touch.clientY,
        };
    };

    const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
        if (!isCircular) {
            return;
        }

        const start = touchStartRef.current;
        touchStartRef.current = null;

        if (!start) {
            return;
        }

        const touch = event.changedTouches[0];

        if (!touch) {
            return;
        }

        const deltaX = touch.clientX - start.x;
        const deltaY = touch.clientY - start.y;

        if (
            Math.abs(deltaX) >= SWIPE_THRESHOLD_PX &&
            Math.abs(deltaX) > Math.abs(deltaY)
        ) {
            if (deltaX < 0) {
                goToNext();
            } else {
                goToPrev();
            }
        }
    };

    if (total === 0) {
        return null;
    }

    const activeProduct = products[realActiveIndex];

    if (!isCircular) {
        return (
            <div
                role="region"
                aria-roledescription="carousel"
                aria-label="Katalog paket konektivitas"
                className={cn('relative w-full', className)}
            >
                <div className="flex justify-center py-6">
                    <div className="w-[84%] max-w-[360px] shrink-0 rounded-2xl shadow-xl ring-2 shadow-sky-950/10 ring-sky-500/20 sm:w-[370px] lg:w-[390px]">
                        <ProductCard product={activeProduct} />
                    </div>
                </div>

                <div className="mt-1 flex flex-col items-center gap-3">
                    <div className="min-w-0 text-center">
                        <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 tabular-nums">
                            <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-slate-900">
                                {formatCounter(1)} / {formatCounter(1)}
                            </span>
                            <span aria-hidden="true" className="text-slate-300">
                                &bull;
                            </span>
                            <span className="truncate font-medium text-slate-700">
                                {activeProduct.name} &mdash;{' '}
                                {activeProduct.country}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const virtualSlides = [...products, ...products, ...products];

    const translateX = metrics
        ? metrics.stageWidth / 2 -
          (safeVirtualIndex * (metrics.slideWidth + metrics.gap) +
              metrics.slideWidth / 2)
        : 0;

    return (
        <div
            role="region"
            aria-roledescription="carousel"
            aria-label="Katalog paket konektivitas"
            tabIndex={0}
            onKeyDown={handleKeyDown}
            className={cn(
                'relative w-full focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none',
                className,
            )}
        >
            {/* Stage */}
            <div className="relative">
                {/* Desktop Prev Button */}
                <button
                    type="button"
                    onClick={goToPrev}
                    aria-label="Paket sebelumnya"
                    className="absolute top-1/2 left-2 z-30 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-lg transition-all duration-200 hover:border-sky-400 hover:text-sky-700 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-95 sm:inline-flex lg:left-3"
                >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>

                {/* Desktop Next Button */}
                <button
                    type="button"
                    onClick={goToNext}
                    aria-label="Paket berikutnya"
                    className="absolute top-1/2 right-2 z-30 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-lg transition-all duration-200 hover:border-sky-400 hover:text-sky-700 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none active:scale-95 sm:inline-flex lg:right-3"
                >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>

                <div
                    ref={stageRef}
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                    className="relative overflow-hidden py-6"
                >
                    {/* Edge Fades */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-0 z-20 hidden w-12 bg-gradient-to-r from-slate-50/90 to-transparent sm:block"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 right-0 z-20 hidden w-12 bg-gradient-to-r from-transparent to-slate-50/90 sm:block"
                    />

                    <div
                        ref={trackRef}
                        onTransitionEnd={handleTrackTransitionEnd}
                        style={{
                            transform: `translate3d(${translateX}px, 0, 0)`,
                        }}
                        className={cn(
                            'flex items-stretch gap-5 sm:gap-6',
                            metrics !== null && isTransitionEnabled
                                ? 'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none'
                                : 'transition-none',
                        )}
                    >
                        {virtualSlides.map((product, index) => {
                            const distance = Math.abs(index - safeVirtualIndex);
                            const isActive = distance === 0;
                            const isAdjacent = distance === 1;
                            const copyIndex = Math.floor(index / total);

                            return (
                                <div
                                    key={`${product.id}-v${copyIndex}`}
                                    ref={
                                        index === 0 ? firstSlideRef : undefined
                                    }
                                    aria-hidden={
                                        !isActive && !isAdjacent
                                            ? true
                                            : undefined
                                    }
                                    className={cn(
                                        'relative w-[84%] max-w-[360px] shrink-0 sm:w-[370px] lg:w-[390px]',
                                        metrics !== null && isTransitionEnabled
                                            ? 'transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none'
                                            : 'transition-none',
                                        isActive &&
                                            'z-20 scale-100 rounded-2xl opacity-100 shadow-xl ring-2 shadow-sky-950/10 ring-sky-500/20',
                                        isAdjacent &&
                                            'z-10 scale-[0.88] opacity-65 hover:opacity-90',
                                        distance >= 2 &&
                                            'pointer-events-none scale-[0.80] opacity-25',
                                    )}
                                >
                                    <div
                                        inert={!isActive ? true : undefined}
                                        className={cn(
                                            'h-full',
                                            !isActive && 'pointer-events-none',
                                        )}
                                    >
                                        <ProductCard product={product} />
                                    </div>

                                    {isAdjacent && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                navigateToVirtualIndex(index)
                                            }
                                            aria-label={`Fokuskan paket ${product.name}`}
                                            className="absolute inset-0 z-20 cursor-pointer rounded-2xl focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none"
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Bottom Indicator & Mobile Navigation Bar */}
            <div className="mt-1 flex flex-col items-center gap-3">
                <div className="flex w-full max-w-md items-center justify-center gap-3">
                    <button
                        type="button"
                        onClick={goToPrev}
                        aria-label="Paket sebelumnya"
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-xs transition-colors hover:border-sky-400 hover:text-sky-700 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none sm:hidden"
                    >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <div className="min-w-0 text-center">
                        <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 tabular-nums">
                            <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-slate-900">
                                {formatCounter(realActiveIndex + 1)} /{' '}
                                {formatCounter(total)}
                            </span>
                            <span aria-hidden="true" className="text-slate-300">
                                &bull;
                            </span>
                            <span className="truncate font-medium text-slate-700">
                                {activeProduct.name} &mdash;{' '}
                                {activeProduct.country}
                            </span>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={goToNext}
                        aria-label="Paket berikutnya"
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-xs transition-colors hover:border-sky-400 hover:text-sky-700 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-none sm:hidden"
                    >
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                </div>

                <div
                    role="tablist"
                    aria-label="Navigasi slide paket"
                    className="flex flex-wrap items-center justify-center gap-1.5"
                >
                    {products.map((product, index) => {
                        const isCurrent = index === realActiveIndex;

                        return (
                            <button
                                key={product.id}
                                type="button"
                                role="tab"
                                aria-selected={isCurrent}
                                aria-label={`Tampilkan paket ${index + 1}: ${product.name}`}
                                onClick={() =>
                                    navigateToVirtualIndex(total + index)
                                }
                                className={cn(
                                    'h-2 rounded-full transition-all duration-300 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:outline-none motion-reduce:transition-none',
                                    isCurrent
                                        ? 'w-6 bg-sky-700'
                                        : 'w-2 bg-slate-300 hover:bg-slate-400',
                                )}
                            />
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

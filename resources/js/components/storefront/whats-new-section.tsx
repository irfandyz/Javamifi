import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    Compass,
    Newspaper,
} from 'lucide-react';
import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type TransitionEvent,
} from 'react';
import { Reveal } from '@/components/storefront/reveal';
import { cn } from '@/lib/utils';
import { show as articleShow } from '@/routes/storefront/articles';
import type { StorefrontArticleSummary } from '@/types/storefront';

const AUTO_SLIDE_INTERVAL_MS = 4500;
const SLIDE_TRANSITION_MS = 500;

const articleShortDateFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
});

const articleLongDateFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
});

export function formatArticlePublishedDate(
    isoString: string | null,
    style: 'short' | 'long' = 'short',
): string {
    if (!isoString) {
        return 'Baru saja';
    }

    const parsed = new Date(isoString);

    if (Number.isNaN(parsed.getTime())) {
        return isoString;
    }

    return style === 'long'
        ? articleLongDateFormatter.format(parsed)
        : articleShortDateFormatter.format(parsed);
}

function shouldUseCompassIcon(category: string): boolean {
    const normalized = category.toLowerCase();

    return (
        normalized.includes('travel') ||
        normalized.includes('bandara') ||
        normalized.includes('destinasi') ||
        normalized.includes('panduan')
    );
}

export interface ArticleCoverVisualProps {
    coverImageUrl: string | null;
    title: string;
    category: string;
    size?: 'card' | 'detail';
    className?: string;
    imageClassName?: string;
}

export function ArticleCoverVisual({
    coverImageUrl,
    title,
    category,
    size = 'card',
    className,
    imageClassName,
}: ArticleCoverVisualProps) {
    const [failedUrl, setFailedUrl] = useState<string | null>(null);
    const showImage = coverImageUrl !== null && failedUrl !== coverImageUrl;
    const useCompass = shouldUseCompassIcon(category);
    const FallbackIcon = useCompass ? Compass : Newspaper;

    if (showImage && coverImageUrl) {
        return (
            <div
                className={cn(
                    'relative overflow-hidden bg-slate-100',
                    className,
                )}
            >
                <img
                    src={coverImageUrl}
                    alt={title}
                    loading={size === 'detail' ? 'eager' : 'lazy'}
                    onError={() => setFailedUrl(coverImageUrl)}
                    className={cn('h-full w-full object-cover', imageClassName)}
                />
            </div>
        );
    }

    return (
        <div
            className={cn(
                'relative overflow-hidden bg-gradient-to-br from-[#0C1E35] via-[#0E3156] to-[#0369A1] text-white',
                className,
            )}
        >
            {/* Subtle radial ocean glow */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'radial-gradient(65% 75% at 88% 18%, rgba(0, 159, 227, 0.32) 0%, rgba(0, 159, 227, 0) 70%)',
                }}
            />

            {/* Subtle concentric travel signal waves */}
            <svg
                aria-hidden="true"
                viewBox="0 0 320 200"
                fill="none"
                className="pointer-events-none absolute right-0 bottom-0 h-full w-full opacity-90"
                preserveAspectRatio="xMaxYMax slice"
            >
                <circle
                    cx="295"
                    cy="185"
                    r="155"
                    stroke="rgba(255, 255, 255, 0.1)"
                    strokeWidth="1.5"
                />
                <circle
                    cx="295"
                    cy="185"
                    r="112"
                    stroke="rgba(255, 255, 255, 0.12)"
                    strokeWidth="1.5"
                />
                <circle
                    cx="295"
                    cy="185"
                    r="70"
                    stroke="rgba(255, 230, 0, 0.25)"
                    strokeWidth="1.5"
                />
                <path
                    d="M-20 155 Q 75 110 165 142 T 340 120"
                    stroke="rgba(255, 255, 255, 0.1)"
                    strokeWidth="1.5"
                    strokeDasharray="4 6"
                />
            </svg>

            <div
                className={cn(
                    'relative z-10 flex h-full w-full flex-col justify-between',
                    size === 'detail' ? 'p-6 sm:p-8' : 'p-5',
                )}
            >
                <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center rounded-full bg-[#FFE600] px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[#0C1E35] shadow-2xs">
                        {category}
                    </span>

                    <span
                        aria-hidden="true"
                        className={cn(
                            'inline-flex shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-sky-200',
                            size === 'detail' ? 'h-11 w-11' : 'h-9 w-9',
                        )}
                    >
                        <FallbackIcon
                            className={
                                size === 'detail' ? 'h-5 w-5' : 'h-4 w-4'
                            }
                        />
                    </span>
                </div>

                <div className="space-y-1.5">
                    <p className="text-[10px] font-semibold tracking-[0.18em] text-sky-200/85 uppercase">
                        JavaMifi Editorial
                    </p>
                    <p
                        className={cn(
                            'font-display leading-snug font-bold text-white/95',
                            size === 'detail'
                                ? 'line-clamp-3 max-w-xl text-lg sm:text-2xl'
                                : 'line-clamp-2 text-sm',
                        )}
                    >
                        {title}
                    </p>
                </div>
            </div>
        </div>
    );
}

export interface ArticleSummaryCardProps {
    article: StorefrontArticleSummary;
    tabIndex?: number;
}

export function ArticleSummaryCard({
    article,
    tabIndex,
}: ArticleSummaryCardProps) {
    return (
        <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-sky-300 hover:shadow-lg">
            <Link
                href={articleShow.url(article.slug)}
                tabIndex={tabIndex}
                className="flex h-full flex-col focus-visible:ring-2 focus-visible:ring-[#009FE3] focus-visible:outline-none focus-visible:ring-inset"
            >
                <ArticleCoverVisual
                    coverImageUrl={article.cover_image_url}
                    title={article.title}
                    category={article.category}
                    size="card"
                    className="aspect-[16/10] w-full shrink-0"
                    imageClassName="transition-transform duration-500 group-hover:scale-[1.04]"
                />

                <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="inline-flex items-center rounded-md bg-sky-50 px-2.5 py-0.5 font-semibold text-[#0369A1]">
                            {article.category}
                        </span>
                        <span aria-hidden="true" className="text-slate-300">
                            &bull;
                        </span>
                        <time
                            dateTime={article.published_at ?? undefined}
                            className="font-medium text-slate-500 tabular-nums"
                        >
                            {formatArticlePublishedDate(article.published_at)}
                        </time>
                    </div>

                    <h3 className="mt-3 line-clamp-2 font-display text-base leading-snug font-bold text-slate-900 transition-colors duration-200 group-hover:text-[#0369A1]">
                        {article.title}
                    </h3>

                    <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-slate-600">
                        {article.excerpt}
                    </p>

                    <div className="mt-4 flex items-center gap-1.5 border-t border-slate-100 pt-3.5 text-sm font-semibold text-[#0369A1]">
                        <span>Baca Selengkapnya</span>
                        <ArrowRight
                            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                            aria-hidden="true"
                        />
                    </div>
                </div>
            </Link>
        </article>
    );
}

function getViewportSlots(): number {
    if (typeof window === 'undefined') {
        return 3;
    }

    if (window.matchMedia('(min-width: 1024px)').matches) {
        return 3;
    }

    if (window.matchMedia('(min-width: 640px)').matches) {
        return 2;
    }

    return 1;
}

function getPrefersReducedMotion(): boolean {
    if (typeof window === 'undefined' || !window.matchMedia) {
        return false;
    }

    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface WhatsNewSectionProps {
    articles: StorefrontArticleSummary[];
}

export function WhatsNewSection({ articles }: WhatsNewSectionProps) {
    const total = articles.length;
    const [activeIndex, setActiveIndex] = useState(0);
    const [viewportSlots, setViewportSlots] = useState<number>(3);
    const [isPaused, setIsPaused] = useState(false);
    const [reducedMotion, setReducedMotion] = useState(false);
    const [slideDirection, setSlideDirection] = useState<
        'next' | 'prev' | null
    >(null);
    const fallbackTimerRef = useRef<number | null>(null);

    const safeActiveIndex = total > 0 ? activeIndex % total : 0;
    const cardsToShow = Math.min(total, viewportSlots);
    const canSlide = total > 1;

    useEffect(() => {
        const updateResponsive = () => {
            setViewportSlots(getViewportSlots());
        };

        updateResponsive();

        const desktopQuery = window.matchMedia('(min-width: 1024px)');
        const tabletQuery = window.matchMedia('(min-width: 640px)');

        desktopQuery.addEventListener('change', updateResponsive);
        tabletQuery.addEventListener('change', updateResponsive);

        return () => {
            desktopQuery.removeEventListener('change', updateResponsive);
            tabletQuery.removeEventListener('change', updateResponsive);
        };
    }, []);

    useEffect(() => {
        const motionQuery = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        );
        const updateMotion = () => {
            setReducedMotion(motionQuery.matches);
        };

        updateMotion();
        motionQuery.addEventListener('change', updateMotion);

        return () => {
            motionQuery.removeEventListener('change', updateMotion);
        };
    }, []);

    const clearFallbackTimer = useCallback(() => {
        if (fallbackTimerRef.current !== null) {
            window.clearTimeout(fallbackTimerRef.current);
            fallbackTimerRef.current = null;
        }
    }, []);

    const commitSlide = useCallback(
        (direction: 'next' | 'prev') => {
            clearFallbackTimer();
            setActiveIndex((prev) => {
                if (total <= 1) {
                    return 0;
                }

                return direction === 'next'
                    ? (prev + 1) % total
                    : (prev - 1 + total) % total;
            });
            setSlideDirection(null);
        },
        [clearFallbackTimer, total],
    );

    const handleNext = useCallback(() => {
        if (!canSlide || slideDirection !== null) {
            return;
        }

        if (reducedMotion || getPrefersReducedMotion()) {
            setActiveIndex((prev) => (prev + 1) % total);
            return;
        }

        setSlideDirection('next');
        clearFallbackTimer();
        fallbackTimerRef.current = window.setTimeout(() => {
            commitSlide('next');
        }, SLIDE_TRANSITION_MS + 60);
    }, [
        canSlide,
        clearFallbackTimer,
        commitSlide,
        reducedMotion,
        slideDirection,
        total,
    ]);

    const handlePrev = useCallback(() => {
        if (!canSlide || slideDirection !== null) {
            return;
        }

        if (reducedMotion || getPrefersReducedMotion()) {
            setActiveIndex((prev) => (prev - 1 + total) % total);
            return;
        }

        setSlideDirection('prev');
        clearFallbackTimer();
        fallbackTimerRef.current = window.setTimeout(() => {
            commitSlide('prev');
        }, SLIDE_TRANSITION_MS + 60);
    }, [
        canSlide,
        clearFallbackTimer,
        commitSlide,
        reducedMotion,
        slideDirection,
        total,
    ]);

    const handleDotSelect = useCallback(
        (targetIndex: number) => {
            if (!canSlide || targetIndex === safeActiveIndex) {
                return;
            }

            if (targetIndex === (safeActiveIndex + 1) % total) {
                handleNext();
                return;
            }

            if (targetIndex === (safeActiveIndex - 1 + total) % total) {
                handlePrev();
                return;
            }

            clearFallbackTimer();
            setSlideDirection(null);
            setActiveIndex(targetIndex);
        },
        [
            canSlide,
            clearFallbackTimer,
            handleNext,
            handlePrev,
            safeActiveIndex,
            total,
        ],
    );

    const handleTrackTransitionEnd = (
        event: TransitionEvent<HTMLDivElement>,
    ) => {
        if (
            event.target !== event.currentTarget ||
            event.propertyName !== 'transform' ||
            slideDirection === null
        ) {
            return;
        }

        commitSlide(slideDirection);
    };

    useEffect(() => {
        return () => {
            clearFallbackTimer();
        };
    }, [clearFallbackTimer]);

    useEffect(() => {
        if (!canSlide || isPaused || reducedMotion) {
            return;
        }

        const intervalId = window.setInterval(() => {
            if (typeof document !== 'undefined' && document.hidden) {
                return;
            }

            handleNext();
        }, AUTO_SLIDE_INTERVAL_MS);

        return () => {
            window.clearInterval(intervalId);
        };
    }, [canSlide, handleNext, isPaused, reducedMotion]);

    if (total === 0) {
        return null;
    }

    const slotWidthPercent = 100 / cardsToShow;

    // Build circular track with 1 buffered item before and 1 buffered item after visible slots
    const trackOffsets = canSlide
        ? Array.from({ length: cardsToShow + 2 }, (_, idx) => idx - 1)
        : [0];

    const translatePercent = !canSlide
        ? 0
        : slideDirection === 'next'
          ? -2 * slotWidthPercent
          : slideDirection === 'prev'
            ? 0
            : -slotWidthPercent;

    return (
        <section
            id="whats-new"
            className="scroll-mt-20 overflow-x-clip border-t border-slate-200/80 bg-[#F8FAFC] py-16 sm:py-20"
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                {/* Section Header */}
                <Reveal variant="up">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                        <div className="max-w-2xl">
                            <div className="inline-flex items-center gap-3">
                                <span
                                    aria-hidden="true"
                                    className="inline-flex items-center gap-1"
                                >
                                    <span className="h-0.5 w-5 rounded-full bg-amber-400" />
                                    <span className="h-0.5 w-3 rounded-full bg-[#009FE3]" />
                                </span>
                                <p className="text-xs font-semibold tracking-wider text-[#0369A1] uppercase">
                                    WHAT&apos;S NEW
                                </p>
                            </div>
                            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                                Berita, Panduan &amp; Promo Terbaru
                            </h2>
                            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                                Tips perjalanan, panduan aktivasi Java eSIM,
                                lokasi booth bandara, serta update layanan
                                terbaru JavaMifi.
                            </p>
                        </div>

                        {canSlide && (
                            <div className="flex items-center gap-2 self-start sm:self-auto">
                                <button
                                    type="button"
                                    onClick={handlePrev}
                                    aria-label="Artikel sebelumnya"
                                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs transition-all duration-200 hover:border-sky-300 hover:bg-sky-50 hover:text-[#0369A1] focus-visible:ring-2 focus-visible:ring-[#009FE3] focus-visible:ring-offset-2 focus-visible:outline-none active:scale-95"
                                >
                                    <ChevronLeft
                                        className="h-5 w-5"
                                        aria-hidden="true"
                                    />
                                </button>
                                <button
                                    type="button"
                                    onClick={handleNext}
                                    aria-label="Artikel berikutnya"
                                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-2xs transition-all duration-200 hover:border-sky-300 hover:bg-sky-50 hover:text-[#0369A1] focus-visible:ring-2 focus-visible:ring-[#009FE3] focus-visible:ring-offset-2 focus-visible:outline-none active:scale-95"
                                >
                                    <ChevronRight
                                        className="h-5 w-5"
                                        aria-hidden="true"
                                    />
                                </button>
                            </div>
                        )}
                    </div>
                </Reveal>

                {/* 1-Row Infinite-Looping Slider */}
                <Reveal variant="up" delayMs={80}>
                    <div
                        role="region"
                        aria-roledescription="carousel"
                        aria-label="Artikel dan panduan terbaru JavaMifi"
                        onMouseEnter={() => setIsPaused(true)}
                        onMouseLeave={() => setIsPaused(false)}
                        onFocusCapture={() => setIsPaused(true)}
                        onBlurCapture={(event) => {
                            if (
                                !event.currentTarget.contains(
                                    event.relatedTarget as Node | null,
                                )
                            ) {
                                setIsPaused(false);
                            }
                        }}
                        className="mt-10"
                    >
                        <div className="-my-2 overflow-hidden py-2">
                            <div
                                onTransitionEnd={handleTrackTransitionEnd}
                                style={{
                                    transform: `translateX(${translatePercent}%)`,
                                }}
                                className={cn(
                                    '-mx-3 flex items-stretch',
                                    slideDirection !== null
                                        ? 'transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]'
                                        : 'transition-none',
                                )}
                            >
                                {trackOffsets.map((offset) => {
                                    const articleIndex =
                                        (safeActiveIndex + offset + total) %
                                        total;
                                    const article = articles[articleIndex];
                                    const isBufferedSlot =
                                        canSlide &&
                                        (offset < 0 || offset >= cardsToShow);

                                    return (
                                        <div
                                            key={`${offset}-${article.id}`}
                                            aria-hidden={
                                                isBufferedSlot || undefined
                                            }
                                            style={{
                                                width: `${slotWidthPercent}%`,
                                            }}
                                            className={cn(
                                                'shrink-0 px-3',
                                                total === 1 && 'max-w-md',
                                            )}
                                        >
                                            <ArticleSummaryCard
                                                article={article}
                                                tabIndex={
                                                    isBufferedSlot
                                                        ? -1
                                                        : undefined
                                                }
                                            />
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Dot Indicators */}
                        {canSlide && (
                            <div className="mt-7 flex items-center justify-center gap-2">
                                {articles.map((article, index) => {
                                    const isActive = index === safeActiveIndex;

                                    return (
                                        <button
                                            key={article.id}
                                            type="button"
                                            onClick={() =>
                                                handleDotSelect(index)
                                            }
                                            aria-label={`Tampilkan artikel ${index + 1}: ${article.title}`}
                                            aria-current={
                                                isActive ? 'true' : undefined
                                            }
                                            className={cn(
                                                'h-2 rounded-full transition-all duration-300 focus-visible:ring-2 focus-visible:ring-[#009FE3] focus-visible:ring-offset-2 focus-visible:outline-none',
                                                isActive
                                                    ? 'w-7 bg-[#009FE3]'
                                                    : 'w-2 bg-slate-300 hover:bg-slate-400',
                                            )}
                                        />
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </Reveal>
            </div>
        </section>
    );
}

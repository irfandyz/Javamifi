import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface HeadlineSlide {
    readonly headline: string;
    readonly description: string;
}

const HEADLINE_SLIDES: readonly HeadlineSlide[] = [
    {
        headline: 'Kini Secepat 5G di 200+ Negara.',
        description:
            'Tetap terhubung di Jepang, Korea, Eropa, hingga Arab Saudi dengan jaringan operator lokal terbaik tanpa ganti kartu SIM.',
    },
    {
        headline: 'Aktivasi Java eSIM Instan via QR.',
        description:
            'Cukup pindai kode QR yang dikirim otomatis ke email Anda—tanpa perangkat tambahan dan tanpa ongkos kirim.',
    },
    {
        headline: 'Pocket WiFi untuk Seluruh Rombongan.',
        description:
            'Berbagi koneksi stabil hingga 16 perangkat sekaligus dengan baterai tahan seharian dan opsi Airport Pickup 24 jam.',
    },
    {
        headline: 'Siap Terhubung Begitu Mendarat.',
        description:
            'Pesan cepat tanpa perlu login, bayar aman via Virtual Account maupun E-Wallet, dan pantau pesanan secara real-time.',
    },
] as const;

const TYPE_SPEED_MS = 42;
const DELETE_SPEED_MS = 24;
const READ_PAUSE_MS = 2600;
const NEXT_SLIDE_PAUSE_MS = 300;

type TypingPhase = 'typing' | 'pausing' | 'deleting' | 'switching';

function getPrefersReducedMotion(): boolean {
    if (typeof window === 'undefined' || !window.matchMedia) {
        return false;
    }

    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function HeroRotatingHeadline() {
    const [reducedMotion] = useState<boolean>(() => getPrefersReducedMotion());
    const [slideIndex, setSlideIndex] = useState(0);
    const [descriptionIndex, setDescriptionIndex] = useState(0);
    const [isDescriptionVisible, setIsDescriptionVisible] = useState(true);
    const [charCount, setCharCount] = useState<number>(() =>
        getPrefersReducedMotion() ? HEADLINE_SLIDES[0].headline.length : 0,
    );
    const [phase, setPhase] = useState<TypingPhase>(() =>
        getPrefersReducedMotion() ? 'pausing' : 'typing',
    );
    const fadeTimerRef = useRef<number | null>(null);

    useEffect(() => {
        if (reducedMotion) {
            return;
        }

        const activeHeadline = HEADLINE_SLIDES[slideIndex].headline;
        let timerId: number;

        if (phase === 'typing') {
            if (charCount < activeHeadline.length) {
                timerId = window.setTimeout(() => {
                    setCharCount((prev) => prev + 1);
                }, TYPE_SPEED_MS);
            } else {
                timerId = window.setTimeout(() => {
                    setPhase('pausing');
                }, READ_PAUSE_MS);
            }
        } else if (phase === 'pausing') {
            timerId = window.setTimeout(() => {
                setPhase('deleting');
            }, 0);
        } else if (phase === 'deleting') {
            if (charCount > 0) {
                timerId = window.setTimeout(() => {
                    const nextCount = charCount - 1;
                    setCharCount(nextCount);

                    if (nextCount === 0) {
                        const nextIndex =
                            (slideIndex + 1) % HEADLINE_SLIDES.length;
                        setIsDescriptionVisible(false);

                        fadeTimerRef.current = window.setTimeout(() => {
                            setDescriptionIndex(nextIndex);
                            setIsDescriptionVisible(true);
                        }, 180);
                    }
                }, DELETE_SPEED_MS);
            } else {
                const nextIndex = (slideIndex + 1) % HEADLINE_SLIDES.length;

                timerId = window.setTimeout(() => {
                    setSlideIndex(nextIndex);
                    setPhase('typing');
                }, NEXT_SLIDE_PAUSE_MS);
            }
        } else {
            timerId = window.setTimeout(() => {
                setPhase('typing');
            }, NEXT_SLIDE_PAUSE_MS);
        }

        return () => {
            window.clearTimeout(timerId);
        };
    }, [charCount, phase, reducedMotion, slideIndex]);

    useEffect(() => {
        return () => {
            if (fadeTimerRef.current !== null) {
                window.clearTimeout(fadeTimerRef.current);
            }
        };
    }, []);

    const activeHeadline = HEADLINE_SLIDES[slideIndex].headline;
    const displayedText = reducedMotion
        ? HEADLINE_SLIDES[0].headline
        : activeHeadline.slice(0, charCount);
    const activeDescription = reducedMotion
        ? HEADLINE_SLIDES[0].description
        : HEADLINE_SLIDES[descriptionIndex].description;

    return (
        <div>
            <h1
                className="animate-hero-enter mt-5 font-display text-3xl leading-[1.15] font-bold tracking-tight text-white sm:text-4xl lg:text-[2.75rem]"
                style={{ animationDelay: '80ms' }}
            >
                <span className="block text-white">Internet Luar Negeri</span>
                <span className="sr-only">
                    {' '}
                    — {HEADLINE_SLIDES[0].headline}
                </span>
                <span
                    aria-hidden="true"
                    aria-live="off"
                    className="mt-1 block min-h-[2.4em] text-sky-300"
                >
                    {displayedText}
                    {!reducedMotion && (
                        <span className="animate-caret-blink ml-1 inline-block h-[0.95em] w-[2.5px] bg-[#FFE600] align-middle" />
                    )}
                </span>
            </h1>

            <p
                aria-live="off"
                className={cn(
                    'animate-hero-enter mt-3 min-h-[4.75rem] max-w-xl text-base leading-relaxed text-sky-100/90 transition-opacity duration-300 sm:min-h-[3.5rem] sm:text-lg',
                    isDescriptionVisible ? 'opacity-100' : 'opacity-0',
                )}
                style={{ animationDelay: '160ms' }}
            >
                {activeDescription}
            </p>
        </div>
    );
}

import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    Calendar,
    Clock,
    Compass,
    EyeOff,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Reveal } from '@/components/storefront/reveal';
import {
    ArticleCoverVisual,
    ArticleSummaryCard,
    formatArticlePublishedDate,
} from '@/components/storefront/whats-new-section';
import GuestLayout from '@/layouts/guest-layout';
import { home } from '@/routes';
import type {
    StorefrontArticleDetail,
    StorefrontArticleShowProps,
} from '@/types/storefront';

function estimateReadingMinutes(content: string): number {
    const words = content
        .trim()
        .split(/\s+/)
        .filter((word) => word.length > 0).length;

    return Math.max(1, Math.ceil(words / 200));
}

interface ContentBlockListProps {
    lines: string[];
}

function renderListBlock(items: string[], key: string): ReactNode {
    return (
        <ul key={key} className="my-4 space-y-2.5 pl-1">
            {items.map((item, itemIdx) => (
                <li
                    key={`${key}-item-${itemIdx}`}
                    className="flex items-start gap-3 text-base leading-relaxed text-slate-700"
                >
                    <span
                        aria-hidden="true"
                        className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#009FE3]"
                    />
                    <span className="min-w-0 flex-1">{item}</span>
                </li>
            ))}
        </ul>
    );
}

function renderRemainingLines(
    lines: ContentBlockListProps['lines'],
    blockKey: string,
): ReactNode {
    if (lines.length === 0) {
        return null;
    }

    const allBullets = lines.every((line) => line.startsWith('- '));

    if (allBullets) {
        return renderListBlock(
            lines.map((line) => line.slice(2).trim()).filter(Boolean),
            `${blockKey}-list`,
        );
    }

    return (
        <p
            key={`${blockKey}-p`}
            className="text-base leading-relaxed text-slate-700"
        >
            {lines.join(' ')}
        </p>
    );
}

/**
 * Safe structured text renderer (pure React nodes, strictly anti-XSS).
 */
function ArticleContentRenderer({ content }: { content: string }) {
    const blocks = content
        .replace(/\r\n/g, '\n')
        .trim()
        .split(/\n\s*\n/)
        .map((block) => block.trim())
        .filter((block) => block.length > 0);

    if (blocks.length === 0) {
        return null;
    }

    return (
        <div className="space-y-4">
            {blocks.map((block, index) => {
                const blockKey = `block-${index}`;
                const lines = block
                    .split('\n')
                    .map((line) => line.trim())
                    .filter((line) => line.length > 0);

                if (lines.length === 0) {
                    return null;
                }

                const firstLine = lines[0];

                if (firstLine.startsWith('## ')) {
                    const headingText = firstLine.slice(3).trim();
                    const restLines = lines.slice(1);

                    return (
                        <div key={blockKey}>
                            <h2 className="mt-8 mb-3 font-display text-xl font-bold tracking-tight text-slate-900">
                                {headingText}
                            </h2>
                            {renderRemainingLines(restLines, blockKey)}
                        </div>
                    );
                }

                const isBulletBlock = lines.every((line) =>
                    line.startsWith('- '),
                );

                if (isBulletBlock) {
                    const listItems = lines
                        .map((line) => line.slice(2).trim())
                        .filter((item) => item.length > 0);

                    return renderListBlock(listItems, blockKey);
                }

                return (
                    <p
                        key={blockKey}
                        className="text-base leading-relaxed text-slate-700"
                    >
                        {lines.join(' ')}
                    </p>
                );
            })}
        </div>
    );
}

interface ArticleHeaderBlockProps {
    article: StorefrontArticleDetail;
    readingMinutes: number;
    variant: 'hero' | 'split';
}

function ArticleHeaderBlock({
    article,
    readingMinutes,
    variant,
}: ArticleHeaderBlockProps) {
    return (
        <header>
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span className="inline-flex items-center rounded-md border border-sky-200/80 bg-sky-50 px-2.5 py-1 font-semibold text-[#0369A1]">
                    {article.category}
                </span>

                <span className="inline-flex items-center gap-1.5 font-medium text-slate-500 tabular-nums">
                    <Calendar
                        className="h-3.5 w-3.5 text-slate-400"
                        aria-hidden="true"
                    />
                    <time dateTime={article.published_at ?? undefined}>
                        {formatArticlePublishedDate(
                            article.published_at,
                            'long',
                        )}
                    </time>
                </span>

                <span aria-hidden="true" className="text-slate-300">
                    &bull;
                </span>

                <span className="inline-flex items-center gap-1.5 font-medium text-slate-500 tabular-nums">
                    <Clock
                        className="h-3.5 w-3.5 text-slate-400"
                        aria-hidden="true"
                    />
                    <span>{readingMinutes} menit baca</span>
                </span>

                {article.is_published === false && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-semibold text-amber-800">
                        <EyeOff className="h-3 w-3" aria-hidden="true" />
                        <span>Pratinjau Draft</span>
                    </span>
                )}
            </div>

            <h1
                className={
                    variant === 'hero'
                        ? 'mt-4 font-display text-3xl leading-tight font-bold tracking-tight text-slate-900 sm:text-4xl'
                        : 'mt-4 font-display text-2xl leading-tight font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-[34px]'
                }
            >
                {article.title}
            </h1>

            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
                {article.excerpt}
            </p>
        </header>
    );
}

export default function StorefrontArticleShow({
    article,
    relatedArticles,
}: StorefrontArticleShowProps) {
    const readingMinutes = estimateReadingMinutes(article.content);
    const whatsNewHref = `${home.url()}#whats-new`;
    const catalogHref = `${home.url()}#katalog`;
    const visibleRelated = relatedArticles.slice(0, 3);

    const coverVisual = (aspectClass: string) => (
        <ArticleCoverVisual
            coverImageUrl={article.cover_image_url}
            title={article.title}
            category={article.category}
            size="detail"
            className={`w-full rounded-3xl border border-slate-200/80 shadow-sm ${aspectClass}`}
        />
    );

    return (
        <GuestLayout>
            <Head title={`${article.title} — JavaMifi Connect`} />

            {/* Main Editorial Article Band */}
            <article className="bg-white py-10 sm:py-14">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Back Navigation */}
                    <div
                        className={
                            article.layout === 'hero_top'
                                ? 'mx-auto mb-8 max-w-5xl'
                                : 'mb-8'
                        }
                    >
                        <Link
                            href={whatsNewHref}
                            className="group inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-all duration-200 hover:border-sky-300 hover:bg-sky-50 hover:text-[#0369A1] focus-visible:ring-2 focus-visible:ring-[#009FE3] focus-visible:ring-offset-2 focus-visible:outline-none"
                        >
                            <ArrowLeft
                                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
                                aria-hidden="true"
                            />
                            <span>Kembali ke Beranda</span>
                        </Link>
                    </div>

                    {/* Dynamic Layout 1: hero_top */}
                    {article.layout === 'hero_top' && (
                        <div className="mx-auto max-w-5xl">
                            <div className="mx-auto max-w-3xl">
                                <ArticleHeaderBlock
                                    article={article}
                                    readingMinutes={readingMinutes}
                                    variant="hero"
                                />
                            </div>

                            <div className="mt-8 sm:mt-10">
                                {coverVisual('aspect-[16/9]')}
                            </div>

                            <div className="mx-auto mt-10 max-w-3xl border-t border-slate-100 pt-8">
                                <ArticleContentRenderer
                                    content={article.content}
                                />
                            </div>
                        </div>
                    )}

                    {/* Dynamic Layout 2: split_left */}
                    {article.layout === 'split_left' && (
                        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
                            <div className="lg:sticky lg:top-24 lg:col-span-5">
                                {coverVisual('aspect-[4/3] lg:aspect-[16/11]')}
                            </div>

                            <div className="lg:col-span-7">
                                <ArticleHeaderBlock
                                    article={article}
                                    readingMinutes={readingMinutes}
                                    variant="split"
                                />

                                <div className="mt-8 border-t border-slate-200/80 pt-7">
                                    <ArticleContentRenderer
                                        content={article.content}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Dynamic Layout 3: split_right */}
                    {article.layout === 'split_right' && (
                        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
                            <div className="lg:col-span-7">
                                <ArticleHeaderBlock
                                    article={article}
                                    readingMinutes={readingMinutes}
                                    variant="split"
                                />

                                <div className="mt-8 border-t border-slate-200/80 pt-7">
                                    <ArticleContentRenderer
                                        content={article.content}
                                    />
                                </div>
                            </div>

                            <div className="lg:sticky lg:top-24 lg:col-span-5">
                                {coverVisual('aspect-[4/3] lg:aspect-[16/11]')}
                            </div>
                        </div>
                    )}
                </div>
            </article>

            {/* Related Articles & Storefront Catalog CTA */}
            <section className="border-t border-slate-200/80 bg-[#F8FAFC] py-14 sm:py-16">
                <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
                    {visibleRelated.length > 0 && (
                        <div>
                            <Reveal variant="up">
                                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                                    <div>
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
                                        <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900">
                                            Artikel Lainnya
                                        </h2>
                                    </div>

                                    <Link
                                        href={whatsNewHref}
                                        className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#0369A1] transition-colors hover:text-[#0C1E35]"
                                    >
                                        <span>Lihat Semua di Beranda</span>
                                        <ArrowRight
                                            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </div>
                            </Reveal>

                            <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {visibleRelated.map((related, idx) => (
                                    <Reveal
                                        key={related.id}
                                        variant="up"
                                        delayMs={idx * 70}
                                        className="h-full"
                                    >
                                        <ArticleSummaryCard article={related} />
                                    </Reveal>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Clean Storefront Catalog CTA */}
                    <Reveal variant="up">
                        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0C1E35] via-[#0E3156] to-[#0369A1] p-7 text-white shadow-md sm:p-10">
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0"
                                style={{
                                    background:
                                        'radial-gradient(60% 80% at 88% 20%, rgba(0, 159, 227, 0.28) 0%, rgba(0, 159, 227, 0) 70%)',
                                }}
                            />

                            <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
                                <div className="max-w-2xl">
                                    <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-sky-300 uppercase">
                                        <Compass
                                            className="h-4 w-4 text-[#FFE600]"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            Siap Berangkat ke Luar Negeri?
                                        </span>
                                    </div>
                                    <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                                        Pilih Konektivitas JavaMifi Sesuai
                                        Perjalanan Anda
                                    </h2>
                                    <p className="mt-2 text-sm leading-relaxed text-sky-100/90">
                                        Tersedia JavaMifi Pocket WiFi 4G &amp;
                                        5G, Java eSIM QR instan, serta JavaSIM
                                        prabayar untuk lebih dari 200 negara
                                        dengan Guest Checkout cepat.
                                    </p>
                                </div>

                                <Link
                                    href={catalogHref}
                                    className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#FFE600] px-6 text-sm font-semibold text-[#0C1E35] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#FEF08A] focus-visible:ring-2 focus-visible:ring-[#FFE600] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C1E35] focus-visible:outline-none active:translate-y-0"
                                >
                                    <span>Jelajahi Paket JavaMifi</span>
                                    <ArrowRight
                                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                                        aria-hidden="true"
                                    />
                                </Link>
                            </div>
                        </div>
                    </Reveal>
                </div>
            </section>
        </GuestLayout>
    );
}

import { Head, Link, router } from '@inertiajs/react';
import {
    AlertTriangle,
    ExternalLink,
    Eye,
    EyeOff,
    LayoutTemplate,
    Newspaper,
    Pencil,
    Plus,
    RotateCcw,
    Search,
    Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { TablePagination } from '@/components/admin/table-pagination';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import AdminLayout from '@/layouts/admin-layout';
import {
    create as createArticle,
    destroy as destroyArticle,
    edit as editArticle,
    toggle as toggleArticle,
} from '@/routes/admin/articles';
import { show as storefrontArticleShow } from '@/routes/storefront/articles';
import type { AdminArticleItem, AdminArticlesIndexProps } from '@/types/admin';
import { getArticleLayoutLabel } from '@/types/storefront';

type ArticleFilter = 'all' | 'published' | 'draft';

const idDateFormatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
});

function formatArticleDate(isoString: string | null): string {
    if (!isoString) {
        return '-';
    }

    const parsed = new Date(isoString);

    if (Number.isNaN(parsed.getTime())) {
        return '-';
    }

    return idDateFormatter.format(parsed);
}

function ArticleThumbnail({ src, alt }: { src: string | null; alt: string }) {
    const [failed, setFailed] = useState(false);

    if (!src || failed) {
        return (
            <span className="inline-flex h-9 w-14 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-[#0C1E35] text-sky-300">
                <Newspaper className="h-4 w-4" aria-hidden="true" />
            </span>
        );
    }

    return (
        <img
            src={src}
            alt={alt}
            onError={() => setFailed(true)}
            className="h-9 w-14 shrink-0 rounded-lg border border-slate-200 object-cover"
        />
    );
}

export default function AdminArticlesIndex({
    articles,
}: AdminArticlesIndexProps) {
    const [activeFilter, setActiveFilter] = useState<ArticleFilter>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [deletingArticle, setDeletingArticle] =
        useState<AdminArticleItem | null>(null);
    const [togglingId, setTogglingId] = useState<number | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const counts = useMemo(
        () => ({
            all: articles.length,
            published: articles.filter((a) => a.is_published).length,
            draft: articles.filter((a) => !a.is_published).length,
        }),
        [articles],
    );

    const filteredArticles = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return articles.filter((article) => {
            if (activeFilter === 'published' && !article.is_published) {
                return false;
            }
            if (activeFilter === 'draft' && article.is_published) {
                return false;
            }

            if (query === '') {
                return true;
            }

            return (
                article.title.toLowerCase().includes(query) ||
                article.category.toLowerCase().includes(query) ||
                article.slug.toLowerCase().includes(query) ||
                article.excerpt.toLowerCase().includes(query)
            );
        });
    }, [articles, activeFilter, searchQuery]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredArticles.length / pageSize),
    );
    const safeCurrentPage = Math.min(currentPage, totalPages);

    const paginatedArticles = useMemo(
        () =>
            filteredArticles.slice(
                (safeCurrentPage - 1) * pageSize,
                safeCurrentPage * pageSize,
            ),
        [filteredArticles, safeCurrentPage, pageSize],
    );

    const hasActiveFilters =
        activeFilter !== 'all' || searchQuery.trim() !== '';

    const handleFilterChange = (filter: ArticleFilter) => {
        setActiveFilter(filter);
        setCurrentPage(1);
    };

    const handleSearchChange = (value: string) => {
        setSearchQuery(value);
        setCurrentPage(1);
    };

    const handlePageSizeChange = (size: number) => {
        setPageSize(size);
        setCurrentPage(1);
    };

    const resetFilters = () => {
        setActiveFilter('all');
        setSearchQuery('');
        setCurrentPage(1);
    };

    const filterTabs: Array<{
        key: ArticleFilter;
        label: string;
        count: number;
    }> = [
        { key: 'all', label: 'Semua', count: counts.all },
        { key: 'published', label: 'Published', count: counts.published },
        { key: 'draft', label: 'Draft', count: counts.draft },
    ];

    const handleToggle = (article: AdminArticleItem) => {
        setTogglingId(article.id);
        router.patch(
            toggleArticle.url(article.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => setTogglingId(null),
            },
        );
    };

    const handleConfirmDelete = () => {
        if (!deletingArticle) {
            return;
        }

        setIsDeleting(true);
        router.delete(destroyArticle.url(deletingArticle.id), {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleting(false);
                setDeletingArticle(null);
            },
        });
    };

    return (
        <AdminLayout
            title="What's New"
            subtitle="Kelola artikel, panduan perjalanan, tips aktivasi eSIM, dan pengumuman terbaru di Storefront."
            actions={
                <Button
                    asChild
                    className="rounded-xl bg-[#0C1E35] text-white shadow-xs hover:bg-sky-700"
                >
                    <Link href={createArticle.url()}>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>Tulis Artikel</span>
                    </Link>
                </Button>
            }
        >
            <Head title="What's New — Admin CMS" />

            {/* Unified Table Card: Command Header + Articles Table */}
            <section
                aria-label="Daftar artikel What's New"
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
                {/* Unified Command Header */}
                <div className="border-b border-slate-200 px-4 py-3">
                    <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
                        <div
                            className="flex flex-wrap items-center gap-1.5"
                            role="tablist"
                            aria-label="Filter status artikel"
                        >
                            {filterTabs.map((tab) => {
                                const isSelected = activeFilter === tab.key;

                                return (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        role="tab"
                                        aria-selected={isSelected}
                                        onClick={() =>
                                            handleFilterChange(tab.key)
                                        }
                                        className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors ${
                                            isSelected
                                                ? 'bg-[#0C1E35] text-white'
                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                                        }`}
                                    >
                                        <span>{tab.label}</span>
                                        <span
                                            className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none tabular-nums ${
                                                isSelected
                                                    ? 'bg-white/15 text-amber-300'
                                                    : 'bg-white text-slate-600'
                                            }`}
                                        >
                                            {tab.count}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 lg:flex-nowrap">
                            <div className="relative w-full sm:w-64">
                                <Search
                                    className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                                    aria-hidden="true"
                                />
                                <Input
                                    type="search"
                                    value={searchQuery}
                                    onChange={(e) =>
                                        handleSearchChange(e.target.value)
                                    }
                                    placeholder="Cari judul, kategori, slug..."
                                    aria-label="Cari artikel"
                                    className="h-8 rounded-lg border-slate-200 bg-white pl-8 text-xs text-slate-900 placeholder:text-slate-400"
                                />
                            </div>

                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-sky-700 transition-colors hover:border-sky-300 hover:bg-sky-50"
                                >
                                    <RotateCcw
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                    />
                                    <span>Reset Filter</span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Articles Table / Empty State */}
                {filteredArticles.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-400">
                            <Newspaper className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <h2 className="mt-4 font-display text-sm font-semibold text-slate-900">
                            {articles.length === 0
                                ? "Belum ada artikel What's New"
                                : 'Tidak ada artikel yang cocok dengan filter'}
                        </h2>
                        <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                            {articles.length === 0
                                ? 'Mulai tulis panduan perjalanan, tips eSIM, atau pengumuman pertama agar tampil di slider beranda.'
                                : 'Ubah kata kunci pencarian atau pilih tab filter lain untuk melihat daftar artikel.'}
                        </p>
                        {articles.length === 0 ? (
                            <Button
                                asChild
                                className="mt-4 rounded-xl bg-[#0C1E35] text-white hover:bg-sky-700"
                            >
                                <Link href={createArticle.url()}>
                                    <Plus
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                    <span>Tulis Artikel Pertama</span>
                                </Link>
                            </Button>
                        ) : (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={resetFilters}
                                className="mt-4 rounded-xl border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                            >
                                Reset Filter
                            </Button>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[880px] text-left text-[13px]">
                            <thead className="border-b border-slate-200 bg-slate-50/80">
                                <tr>
                                    <th className="px-4 py-2.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Artikel
                                    </th>
                                    <th className="px-4 py-2.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Layout
                                    </th>
                                    <th className="px-4 py-2.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Status
                                    </th>
                                    <th className="px-4 py-2.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Tanggal
                                    </th>
                                    <th className="px-4 py-2.5 text-right text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {paginatedArticles.map((article) => {
                                    const isToggling =
                                        togglingId === article.id;

                                    return (
                                        <tr
                                            key={article.id}
                                            className="transition-colors hover:bg-sky-50/40"
                                        >
                                            <td className="px-4 py-2.5 align-middle">
                                                <div className="flex items-center gap-3">
                                                    <ArticleThumbnail
                                                        src={
                                                            article.cover_image_url
                                                        }
                                                        alt={article.title}
                                                    />
                                                    <div className="min-w-0">
                                                        <p className="line-clamp-1 text-[13px] leading-snug font-semibold text-slate-900">
                                                            {article.title}
                                                        </p>
                                                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] leading-tight text-slate-500">
                                                            <span className="inline-flex items-center rounded-md border border-sky-200/80 bg-sky-50 px-1.5 py-0.5 text-[10px] font-medium text-sky-700">
                                                                {
                                                                    article.category
                                                                }
                                                            </span>
                                                            <span aria-hidden="true">
                                                                •
                                                            </span>
                                                            <span className="max-w-[240px] truncate font-mono text-[11px] text-slate-400">
                                                                /{article.slug}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-4 py-2.5 align-middle">
                                                <span className="inline-flex w-fit items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] leading-tight font-medium text-slate-700">
                                                    <LayoutTemplate
                                                        className="h-3 w-3 text-slate-400"
                                                        aria-hidden="true"
                                                    />
                                                    <span>
                                                        {getArticleLayoutLabel(
                                                            article.layout,
                                                        )}
                                                    </span>
                                                </span>
                                            </td>

                                            <td className="px-4 py-2.5 align-middle">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] leading-tight font-medium ${
                                                        article.is_published
                                                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                                            : 'border-amber-200 bg-amber-50 text-amber-800'
                                                    }`}
                                                >
                                                    <span
                                                        className={`h-1.5 w-1.5 rounded-full ${
                                                            article.is_published
                                                                ? 'bg-emerald-500'
                                                                : 'bg-amber-500'
                                                        }`}
                                                        aria-hidden="true"
                                                    />
                                                    <span>
                                                        {article.is_published
                                                            ? 'Published'
                                                            : 'Draft'}
                                                    </span>
                                                </span>
                                            </td>

                                            <td className="px-4 py-2.5 align-middle whitespace-nowrap tabular-nums">
                                                <p className="text-xs font-medium text-slate-800">
                                                    {formatArticleDate(
                                                        article.published_at ??
                                                            article.created_at,
                                                    )}
                                                </p>
                                                <p className="mt-0.5 text-[11px] text-slate-400">
                                                    {article.published_at
                                                        ? 'Terbit'
                                                        : 'Dibuat'}
                                                </p>
                                            </td>

                                            <td className="px-4 py-2.5 align-middle">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    {article.is_published && (
                                                        <a
                                                            href={storefrontArticleShow.url(
                                                                article.slug,
                                                            )}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            title="Lihat artikel di Storefront"
                                                            className="inline-flex h-7 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700"
                                                        >
                                                            <ExternalLink
                                                                className="h-3.5 w-3.5"
                                                                aria-hidden="true"
                                                            />
                                                            <span>Lihat</span>
                                                        </a>
                                                    )}

                                                    <Link
                                                        href={editArticle.url(
                                                            article.id,
                                                        )}
                                                        title="Edit artikel"
                                                        className="inline-flex h-7 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-sky-300 hover:text-sky-700"
                                                    >
                                                        <Pencil
                                                            className="h-3.5 w-3.5"
                                                            aria-hidden="true"
                                                        />
                                                        <span>Edit</span>
                                                    </Link>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleToggle(
                                                                article,
                                                            )
                                                        }
                                                        disabled={isToggling}
                                                        title={
                                                            article.is_published
                                                                ? 'Ubah menjadi Draft'
                                                                : 'Publikasikan artikel'
                                                        }
                                                        className={`inline-flex h-7 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors disabled:opacity-60 ${
                                                            article.is_published
                                                                ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                                                                : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                                                        }`}
                                                    >
                                                        {isToggling ? (
                                                            <Spinner className="h-3.5 w-3.5" />
                                                        ) : article.is_published ? (
                                                            <EyeOff
                                                                className="h-3.5 w-3.5"
                                                                aria-hidden="true"
                                                            />
                                                        ) : (
                                                            <Eye
                                                                className="h-3.5 w-3.5"
                                                                aria-hidden="true"
                                                            />
                                                        )}
                                                        <span>
                                                            {article.is_published
                                                                ? 'Draft'
                                                                : 'Publish'}
                                                        </span>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setDeletingArticle(
                                                                article,
                                                            )
                                                        }
                                                        title="Hapus artikel"
                                                        aria-label={`Hapus ${article.title}`}
                                                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-200 bg-white text-rose-600 transition-colors hover:bg-rose-50 hover:text-rose-700"
                                                    >
                                                        <Trash2
                                                            className="h-3.5 w-3.5"
                                                            aria-hidden="true"
                                                        />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                <TablePagination
                    currentPage={safeCurrentPage}
                    totalItems={filteredArticles.length}
                    pageSize={pageSize}
                    onPageChange={setCurrentPage}
                    onPageSizeChange={handlePageSizeChange}
                    itemLabel="artikel"
                />
            </section>

            {/* Delete Confirmation Modal */}
            <Dialog
                open={deletingArticle !== null}
                onOpenChange={(open) => {
                    if (!open && !isDeleting) {
                        setDeletingArticle(null);
                    }
                }}
            >
                <DialogContent className="rounded-2xl border-slate-200 bg-white sm:max-w-md">
                    <DialogHeader>
                        <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600">
                            <AlertTriangle
                                className="h-5 w-5"
                                aria-hidden="true"
                            />
                        </div>
                        <DialogTitle className="font-display text-base font-semibold text-slate-900">
                            Hapus Artikel?
                        </DialogTitle>
                        <DialogDescription className="text-sm leading-relaxed text-slate-600">
                            Anda akan menghapus artikel{' '}
                            <span className="font-semibold text-slate-900">
                                {deletingArticle?.title}
                            </span>{' '}
                            secara permanen beserta file gambar cover lokal jika
                            ada. Tindakan ini tidak dapat dibatalkan.
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="mt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeletingArticle(null)}
                            disabled={isDeleting}
                            className="rounded-xl border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        >
                            Batal
                        </Button>
                        <Button
                            type="button"
                            onClick={handleConfirmDelete}
                            disabled={isDeleting}
                            className="rounded-xl bg-rose-600 text-white hover:bg-rose-700"
                        >
                            {isDeleting && <Spinner />}
                            <span>
                                {isDeleting ? 'Menghapus...' : 'Ya, Hapus'}
                            </span>
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}

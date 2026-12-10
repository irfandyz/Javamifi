import { Link, useForm } from '@inertiajs/react';
import {
    AlertCircle,
    AlignLeft,
    Check,
    FileText,
    Image as ImageIcon,
    Info,
    LayoutTemplate,
    Link2,
    Newspaper,
    Save,
    Trash2,
    Upload,
} from 'lucide-react';
import {
    useEffect,
    useMemo,
    useRef,
    useState,
    type ChangeEvent,
    type FormEvent,
} from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import {
    index as articlesIndex,
    store as storeArticle,
    update as updateArticle,
} from '@/routes/admin/articles';
import type { AdminArticleItem } from '@/types/admin';
import { getArticleLayoutLabel, type ArticleLayout } from '@/types/storefront';

const POPULAR_CATEGORIES = [
    'Tips eSIM',
    'Panduan Travel',
    'Info Bandara',
    'Produk & Fitur',
    'Promo',
] as const;

const INPUT_CLASS =
    'rounded-xl border border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus-visible:border-sky-500 focus-visible:ring-sky-500/20';

const TEXTAREA_CLASS =
    'flex w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 shadow-xs placeholder:text-slate-400 focus-visible:border-sky-500 focus-visible:ring-2 focus-visible:ring-sky-500/20 focus-visible:outline-none';

interface LayoutOption {
    value: ArticleLayout;
    title: string;
    description: string;
}

const LAYOUT_OPTIONS: ReadonlyArray<LayoutOption> = [
    {
        value: 'hero_top',
        title: 'Cover di Atas',
        description:
            'Gambar cover lebar penuh di atas, teks artikel mengalir di bawah.',
    },
    {
        value: 'split_left',
        title: 'Gambar Kiri',
        description:
            'Gambar cover sticky di kolom kiri, isi artikel di kolom kanan.',
    },
    {
        value: 'split_right',
        title: 'Gambar Kanan',
        description:
            'Judul & isi artikel di kolom kiri, gambar cover sticky di kanan.',
    },
];

function toPreviewSlug(value: string): string {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
}

function formatFileSizeKb(bytes: number): string {
    return `${Math.max(1, Math.round(bytes / 1024)).toLocaleString('id-ID')} KB`;
}

interface ArticleFormData {
    title: string;
    slug: string;
    category: string;
    excerpt: string;
    content: string;
    layout: ArticleLayout;
    cover_image_file: File | null;
    cover_image_url: string;
    remove_cover_image: boolean;
    is_published: boolean;
}

export interface ArticleFormProps {
    mode: 'create' | 'edit';
    article?: AdminArticleItem | null;
}

function buildInitialData(article: AdminArticleItem | null): ArticleFormData {
    return {
        title: article?.title ?? '',
        slug: article?.slug ?? '',
        category: article?.category ?? '',
        excerpt: article?.excerpt ?? '',
        content: article?.content ?? '',
        layout: article?.layout ?? 'hero_top',
        cover_image_file: null,
        cover_image_url:
            article && !article.is_local_cover_image
                ? (article.cover_image_url ?? '')
                : '',
        remove_cover_image: false,
        is_published: article?.is_published ?? true,
    };
}

function LayoutWireframe({
    layout,
    selected,
}: {
    layout: ArticleLayout;
    selected: boolean;
}) {
    const imgBlock = selected
        ? 'border-[#009FE3]/40 bg-[#009FE3]/15 text-[#009FE3]'
        : 'border-slate-200 bg-slate-100 text-slate-400';
    const titleBar = selected ? 'bg-[#0C1E35]/80' : 'bg-slate-400/70';
    const lineBar = selected ? 'bg-sky-300/70' : 'bg-slate-200';

    if (layout === 'hero_top') {
        return (
            <div className="flex h-20 w-full flex-col gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50/80 p-2">
                <div
                    className={`flex h-9 w-full items-center justify-center rounded-md border ${imgBlock}`}
                >
                    <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                    <div className={`h-1.5 w-3/4 rounded-full ${titleBar}`} />
                    <div className={`h-1 w-full rounded-full ${lineBar}`} />
                    <div className={`h-1 w-5/6 rounded-full ${lineBar}`} />
                </div>
            </div>
        );
    }

    if (layout === 'split_left') {
        return (
            <div className="grid h-20 w-full grid-cols-12 gap-2 rounded-lg border border-slate-200/80 bg-slate-50/80 p-2">
                <div
                    className={`col-span-5 flex h-full items-center justify-center rounded-md border ${imgBlock}`}
                >
                    <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
                <div className="col-span-7 flex flex-col justify-center space-y-1.5">
                    <div className={`h-1.5 w-4/5 rounded-full ${titleBar}`} />
                    <div className={`h-1 w-full rounded-full ${lineBar}`} />
                    <div className={`h-1 w-11/12 rounded-full ${lineBar}`} />
                    <div className={`h-1 w-3/4 rounded-full ${lineBar}`} />
                </div>
            </div>
        );
    }

    return (
        <div className="grid h-20 w-full grid-cols-12 gap-2 rounded-lg border border-slate-200/80 bg-slate-50/80 p-2">
            <div className="col-span-7 flex flex-col justify-center space-y-1.5">
                <div className={`h-1.5 w-4/5 rounded-full ${titleBar}`} />
                <div className={`h-1 w-full rounded-full ${lineBar}`} />
                <div className={`h-1 w-11/12 rounded-full ${lineBar}`} />
                <div className={`h-1 w-3/4 rounded-full ${lineBar}`} />
            </div>
            <div
                className={`col-span-5 flex h-full items-center justify-center rounded-md border ${imgBlock}`}
            >
                <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
            </div>
        </div>
    );
}

export function ArticleForm({ mode, article = null }: ArticleFormProps) {
    const isEditing = mode === 'edit' && article !== null;
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const { data, setData, post, processing, errors, transform } =
        useForm<ArticleFormData>(buildInitialData(article));

    const [objectUrl, setObjectUrl] = useState<string | null>(null);
    const [imageErrorUrl, setImageErrorUrl] = useState<string | null>(null);

    useEffect(() => {
        if (!data.cover_image_file) {
            setObjectUrl(null);
            return;
        }

        const nextObjectUrl = URL.createObjectURL(data.cover_image_file);
        setObjectUrl(nextObjectUrl);

        return () => {
            URL.revokeObjectURL(nextObjectUrl);
        };
    }, [data.cover_image_file]);

    const previewImageUrl = useMemo(() => {
        if (objectUrl) {
            return objectUrl;
        }

        if (data.remove_cover_image) {
            return null;
        }

        const trimmedUrl = data.cover_image_url.trim();

        if (trimmedUrl !== '') {
            return trimmedUrl;
        }

        if (article?.is_local_cover_image && article.cover_image_url) {
            return article.cover_image_url;
        }

        return null;
    }, [
        objectUrl,
        data.remove_cover_image,
        data.cover_image_url,
        article?.is_local_cover_image,
        article?.cover_image_url,
    ]);

    const hasValidPreviewImage =
        previewImageUrl !== null && imageErrorUrl !== previewImageUrl;

    const fieldErrors = errors as Record<string, string | undefined>;
    const errorCount = Object.values(fieldErrors).filter(Boolean).length;

    const previewSlug =
        toPreviewSlug(data.slug) ||
        toPreviewSlug(data.title) ||
        'otomatis-dari-judul';

    const excerptLength = data.excerpt.length;
    const contentLength = data.content.trim().length;

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files?.[0] ?? null;

        if (!selectedFile) {
            return;
        }

        setImageErrorUrl(null);
        setData({
            ...data,
            cover_image_file: selectedFile,
            remove_cover_image: false,
        });
    };

    const handleCoverUrlChange = (value: string) => {
        setImageErrorUrl(null);

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }

        const shouldMarkRemoved =
            value.trim() === '' &&
            isEditing &&
            article !== null &&
            !article.is_local_cover_image &&
            Boolean(article.cover_image_url);

        setData({
            ...data,
            cover_image_url: value,
            cover_image_file: null,
            remove_cover_image: shouldMarkRemoved,
        });
    };

    const handleRemoveCoverImage = () => {
        setImageErrorUrl(null);

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }

        setData({
            ...data,
            cover_image_file: null,
            cover_image_url: '',
            remove_cover_image: true,
        });
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        transform((formData) => {
            const payload: Record<string, unknown> = {
                title: formData.title,
                slug: formData.slug,
                category: formData.category,
                excerpt: formData.excerpt,
                content: formData.content,
                layout: formData.layout,
                cover_image_url: formData.cover_image_url,
                remove_cover_image: formData.remove_cover_image,
                is_published: formData.is_published,
            };

            if (formData.cover_image_file instanceof File) {
                payload.cover_image_file = formData.cover_image_file;
            }

            if (isEditing) {
                payload._method = 'put';
            }

            return payload;
        });

        const targetUrl =
            isEditing && article
                ? updateArticle.url(article.id)
                : storeArticle.url();

        post(targetUrl, {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    const previewCoverBlock = (aspectClass: string) => (
        <div
            className={`relative overflow-hidden rounded-xl border border-slate-200 bg-[#0C1E35] ${aspectClass}`}
        >
            {hasValidPreviewImage && previewImageUrl ? (
                <img
                    src={previewImageUrl}
                    alt={data.title.trim() || 'Pratinjau gambar cover'}
                    onError={() => setImageErrorUrl(previewImageUrl)}
                    className="h-full w-full object-cover"
                />
            ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-[#0C1E35] p-3 text-center text-sky-200/80">
                    <Newspaper
                        className="h-5 w-5 text-[#009FE3]"
                        aria-hidden="true"
                    />
                    <span className="text-[10px] font-medium tracking-wide text-slate-300 uppercase">
                        Fallback Editorial
                    </span>
                </div>
            )}
        </div>
    );

    const previewTextBlock = (
        <div className="min-w-0 space-y-2">
            <span className="inline-flex items-center rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-sky-700 uppercase">
                {data.category.trim() || 'Kategori'}
            </span>
            <h3 className="line-clamp-2 font-display text-sm leading-snug font-bold text-slate-900">
                {data.title.trim() || 'Judul Artikel Belum Diisi'}
            </h3>
            <p className="line-clamp-3 text-xs leading-relaxed text-slate-600">
                {data.excerpt.trim() ||
                    'Ringkasan artikel 1-2 kalimat akan tampil di sini sebagai pratinjau kartu dan pembuka halaman detail.'}
            </p>
        </div>
    );

    return (
        <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12"
        >
            {/* Kolom Kiri: Kartu Section Form */}
            <div className="space-y-5 lg:col-span-8">
                {/* Kartu 1 — Informasi Artikel */}
                <section
                    aria-labelledby="section-article-info"
                    className="rounded-2xl border border-slate-200 bg-white shadow-xs"
                >
                    <div className="flex items-center gap-3 border-b border-slate-200 px-6 py-4">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700">
                            <FileText className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div>
                            <h2
                                id="section-article-info"
                                className="font-display text-sm font-semibold text-slate-900"
                            >
                                Informasi Artikel
                            </h2>
                            <p className="text-xs text-slate-500">
                                Atur judul, slug URL, kategori editorial,
                                ringkasan, dan status publikasi Storefront.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-5 p-6">
                        {/* Judul & Slug */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div className="space-y-1.5 sm:col-span-2">
                                <Label
                                    htmlFor="article-title"
                                    className="text-slate-700"
                                >
                                    Judul Artikel
                                </Label>
                                <Input
                                    id="article-title"
                                    value={data.title}
                                    onChange={(e) =>
                                        setData('title', e.target.value)
                                    }
                                    placeholder="Panduan Aktivasi Java eSIM Kurang dari 1 Menit Sebelum Mendarat"
                                    required
                                    maxLength={180}
                                    className={INPUT_CLASS}
                                />
                                <InputError message={fieldErrors.title} />
                            </div>

                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="article-slug"
                                    className="text-slate-700"
                                >
                                    Slug URL{' '}
                                    <span className="font-normal text-slate-400">
                                        (opsional, auto-generate)
                                    </span>
                                </Label>
                                <Input
                                    id="article-slug"
                                    value={data.slug}
                                    onChange={(e) =>
                                        setData('slug', e.target.value)
                                    }
                                    placeholder="otomatis-dari-judul-artikel"
                                    maxLength={200}
                                    className={`${INPUT_CLASS} font-mono text-xs`}
                                />
                                <p className="truncate font-mono text-[11px] text-slate-400">
                                    /whats-new/{previewSlug}
                                </p>
                                <InputError message={fieldErrors.slug} />
                            </div>

                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="article-category"
                                    className="text-slate-700"
                                >
                                    Kategori
                                </Label>
                                <Input
                                    id="article-category"
                                    value={data.category}
                                    onChange={(e) =>
                                        setData('category', e.target.value)
                                    }
                                    placeholder="Tips eSIM"
                                    required
                                    maxLength={60}
                                    className={INPUT_CLASS}
                                />
                                <InputError message={fieldErrors.category} />
                            </div>
                        </div>

                        {/* Quick Chips Kategori Populer */}
                        <div className="space-y-1.5">
                            <span className="text-xs font-medium text-slate-500">
                                Pilih cepat kategori populer:
                            </span>
                            <div className="flex flex-wrap items-center gap-1.5">
                                {POPULAR_CATEGORIES.map((categoryOption) => {
                                    const isSelected =
                                        data.category.trim().toLowerCase() ===
                                        categoryOption.toLowerCase();

                                    return (
                                        <button
                                            key={categoryOption}
                                            type="button"
                                            onClick={() =>
                                                setData(
                                                    'category',
                                                    categoryOption,
                                                )
                                            }
                                            className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                                                isSelected
                                                    ? 'border-[#009FE3] bg-sky-50 text-sky-800'
                                                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900'
                                            }`}
                                        >
                                            {categoryOption}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Ringkasan / Excerpt */}
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                                <Label
                                    htmlFor="article-excerpt"
                                    className="text-slate-700"
                                >
                                    Ringkasan Singkat (Excerpt)
                                </Label>
                                <span
                                    className={`text-xs tabular-nums ${
                                        excerptLength > 300
                                            ? 'font-semibold text-amber-700'
                                            : 'text-slate-400'
                                    }`}
                                >
                                    {excerptLength}/320 karakter
                                </span>
                            </div>
                            <textarea
                                id="article-excerpt"
                                rows={3}
                                required
                                maxLength={320}
                                value={data.excerpt}
                                onChange={(e) =>
                                    setData('excerpt', e.target.value)
                                }
                                placeholder="Tulis ringkasan singkat 1–2 kalimat yang menarik untuk kartu slider What's New..."
                                className={TEXTAREA_CLASS}
                            />
                            <InputError message={fieldErrors.excerpt} />
                        </div>

                        {/* Status Publikasi */}
                        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3">
                            <Checkbox
                                id="article-is-published"
                                checked={data.is_published}
                                onCheckedChange={(checked) =>
                                    setData('is_published', checked === true)
                                }
                                className="mt-0.5 border-slate-300 bg-white data-[state=checked]:border-[#0C1E35] data-[state=checked]:bg-[#0C1E35] data-[state=checked]:text-white"
                            />
                            <div className="space-y-0.5">
                                <Label
                                    htmlFor="article-is-published"
                                    className="cursor-pointer text-sm font-medium text-slate-900"
                                >
                                    Publikasikan di Storefront
                                </Label>
                                <p className="text-xs text-slate-500">
                                    Artikel berstatus Published langsung tampil
                                    di slider What&apos;s New beranda; Draft
                                    hanya terlihat di Admin CMS.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Kartu 2 — Gambar Cover */}
                <section
                    aria-labelledby="section-article-cover"
                    className="rounded-2xl border border-slate-200 bg-white shadow-xs"
                >
                    <div className="flex items-center gap-3 border-b border-slate-200 px-6 py-4">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700">
                            <ImageIcon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div>
                            <h2
                                id="section-article-cover"
                                className="font-display text-sm font-semibold text-slate-900"
                            >
                                Gambar Cover
                            </h2>
                            <p className="text-xs text-slate-500">
                                Unggah file JPG/PNG/WebP (maks. 2 MB) atau
                                gunakan URL gambar eksternal / path lokal.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-5 p-6">
                        {/* Area Upload + Preview */}
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-start">
                            <div className="sm:col-span-5">
                                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                                    {hasValidPreviewImage && previewImageUrl ? (
                                        <img
                                            src={previewImageUrl}
                                            alt="Pratinjau cover artikel"
                                            onError={() =>
                                                setImageErrorUrl(
                                                    previewImageUrl,
                                                )
                                            }
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-3 text-center text-slate-400">
                                            <ImageIcon
                                                className="h-6 w-6"
                                                aria-hidden="true"
                                            />
                                            <span className="text-xs font-medium text-slate-500">
                                                Belum ada gambar cover
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-3 sm:col-span-7">
                                <input
                                    ref={fileInputRef}
                                    id="article-cover-file"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleFileChange}
                                    className="sr-only"
                                />

                                <div className="flex flex-wrap items-center gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() =>
                                            fileInputRef.current?.click()
                                        }
                                        className="rounded-xl border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700"
                                    >
                                        <Upload
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            {data.cover_image_file
                                                ? 'Ganti File Gambar'
                                                : 'Unggah Gambar Cover'}
                                        </span>
                                    </Button>

                                    {previewImageUrl && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={handleRemoveCoverImage}
                                            className="rounded-xl border-rose-200 bg-white text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                                        >
                                            <Trash2
                                                className="h-4 w-4"
                                                aria-hidden="true"
                                            />
                                            <span>Hapus Gambar</span>
                                        </Button>
                                    )}
                                </div>

                                {data.cover_image_file ? (
                                    <p className="text-xs text-slate-600">
                                        File siap diunggah:{' '}
                                        <span className="font-medium text-slate-900">
                                            {data.cover_image_file.name}
                                        </span>{' '}
                                        <span className="text-slate-400 tabular-nums">
                                            (
                                            {formatFileSizeKb(
                                                data.cover_image_file.size,
                                            )}
                                            )
                                        </span>
                                    </p>
                                ) : data.remove_cover_image ? (
                                    <p className="text-xs text-amber-700">
                                        Gambar cover akan dihapus saat perubahan
                                        disimpan.
                                    </p>
                                ) : article?.is_local_cover_image &&
                                  article.cover_image_url &&
                                  data.cover_image_url.trim() === '' ? (
                                    <p className="text-xs text-slate-500">
                                        Menggunakan file gambar tersimpan di
                                        storage lokal. Unggah file baru atau
                                        masukkan URL di bawah untuk mengganti.
                                    </p>
                                ) : (
                                    <p className="text-xs text-slate-500">
                                        Format didukung: JPG, JPEG, PNG, atau
                                        WebP dengan ukuran maksimal 2 MB. Rasio
                                        disarankan 16:10.
                                    </p>
                                )}

                                <InputError
                                    message={fieldErrors.cover_image_file}
                                />
                            </div>
                        </div>

                        {/* Opsi Alternatif: URL Gambar Cover */}
                        <div className="space-y-1.5 border-t border-slate-100 pt-4">
                            <Label
                                htmlFor="article-cover-url"
                                className="inline-flex items-center gap-1.5 text-slate-700"
                            >
                                <Link2
                                    className="h-3.5 w-3.5 text-slate-400"
                                    aria-hidden="true"
                                />
                                <span>
                                    Atau Masukkan URL Gambar Cover{' '}
                                    <span className="font-normal text-slate-400">
                                        (opsional)
                                    </span>
                                </span>
                            </Label>
                            <Input
                                id="article-cover-url"
                                value={data.cover_image_url}
                                onChange={(e) =>
                                    handleCoverUrlChange(e.target.value)
                                }
                                placeholder="https://images.example.com/travel-esim.webp atau /assets/image/..."
                                maxLength={500}
                                className={INPUT_CLASS}
                            />
                            <p className="text-xs text-slate-500">
                                Harus diawali{' '}
                                <code className="font-mono">https://</code>,{' '}
                                <code className="font-mono">http://</code>, atau{' '}
                                <code className="font-mono">/</code>. Jika
                                kosong, Storefront menampilkan visual editorial
                                JavaMifi.
                            </p>
                            <InputError message={fieldErrors.cover_image_url} />
                        </div>
                    </div>
                </section>

                {/* Kartu 3 — Pengaturan Layout Halaman Detail */}
                <section
                    aria-labelledby="section-article-layout"
                    className="rounded-2xl border border-slate-200 bg-white shadow-xs"
                >
                    <div className="flex items-center gap-3 border-b border-slate-200 px-6 py-4">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700">
                            <LayoutTemplate
                                className="h-4 w-4"
                                aria-hidden="true"
                            />
                        </span>
                        <div>
                            <h2
                                id="section-article-layout"
                                className="font-display text-sm font-semibold text-slate-900"
                            >
                                Pengaturan Layout Halaman Detail
                            </h2>
                            <p className="text-xs text-slate-500">
                                Pilih penempatan gambar cover dan teks saat
                                pelanggan membuka halaman detail artikel.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-3 p-6">
                        <div
                            role="radiogroup"
                            aria-label="Pilihan layout halaman detail artikel"
                            className="grid grid-cols-1 gap-3 sm:grid-cols-3"
                        >
                            {LAYOUT_OPTIONS.map((option) => {
                                const isSelected = data.layout === option.value;

                                return (
                                    <button
                                        key={option.value}
                                        type="button"
                                        role="radio"
                                        aria-checked={isSelected}
                                        onClick={() =>
                                            setData('layout', option.value)
                                        }
                                        className={`flex flex-col gap-3 rounded-xl border p-3.5 text-left transition-all ${
                                            isSelected
                                                ? 'border-[#009FE3] bg-sky-50/50 ring-2 ring-[#009FE3]/25'
                                                : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/40'
                                        }`}
                                    >
                                        <LayoutWireframe
                                            layout={option.value}
                                            selected={isSelected}
                                        />

                                        <div className="space-y-1">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="text-sm font-semibold text-slate-900">
                                                    {option.title}
                                                </span>
                                                {isSelected && (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#009FE3] px-2 py-0.5 text-[10px] font-semibold text-white">
                                                        <Check
                                                            className="h-3 w-3"
                                                            aria-hidden="true"
                                                        />
                                                        <span>Dipilih</span>
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-xs leading-relaxed text-slate-500">
                                                {option.description}
                                            </p>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        <InputError message={fieldErrors.layout} />
                    </div>
                </section>

                {/* Kartu 4 — Isi Artikel */}
                <section
                    aria-labelledby="section-article-content"
                    className="rounded-2xl border border-slate-200 bg-white shadow-xs"
                >
                    <div className="flex items-center gap-3 border-b border-slate-200 px-6 py-4">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sky-200 bg-sky-50 text-sky-700">
                            <AlignLeft className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div>
                            <h2
                                id="section-article-content"
                                className="font-display text-sm font-semibold text-slate-900"
                            >
                                Isi Artikel
                            </h2>
                            <p className="text-xs text-slate-500">
                                Tulis konten lengkap dalam format teks
                                terstruktur yang aman dari XSS.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-3 p-6">
                        <div className="flex items-start gap-2.5 rounded-xl border border-sky-200/80 bg-sky-50/70 px-3.5 py-2.5 text-xs text-slate-700">
                            <Info
                                className="mt-0.5 h-4 w-4 shrink-0 text-sky-700"
                                aria-hidden="true"
                            />
                            <p className="leading-relaxed">
                                Gunakan{' '}
                                <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-900">
                                    ## Subjudul
                                </code>{' '}
                                untuk subjudul,{' '}
                                <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-900">
                                    - Poin
                                </code>{' '}
                                untuk daftar, dan baris kosong untuk paragraf
                                baru.
                            </p>
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                                <Label
                                    htmlFor="article-content"
                                    className="text-slate-700"
                                >
                                    Konten Lengkap
                                </Label>
                                <span className="text-xs text-slate-400 tabular-nums">
                                    {contentLength.toLocaleString('id-ID')}{' '}
                                    karakter (min. 20)
                                </span>
                            </div>
                            <textarea
                                id="article-content"
                                rows={12}
                                required
                                value={data.content}
                                onChange={(e) =>
                                    setData('content', e.target.value)
                                }
                                placeholder={
                                    'Tulis paragraf pembuka di sini...\n\n## Langkah Persiapan\n- Pastikan perangkat mendukung eSIM.\n- Aktifkan koneksi internet stabil saat memindai QR Code.'
                                }
                                className={`${TEXTAREA_CLASS} min-h-[260px] leading-relaxed`}
                            />
                            <InputError message={fieldErrors.content} />
                        </div>
                    </div>
                </section>
            </div>

            {/* Kolom Kanan: Sticky Live Mini Preview + Aksi Simpan */}
            <aside className="space-y-4 lg:sticky lg:top-24 lg:col-span-4">
                {/* Kartu Live Mini Preview */}
                <section
                    aria-label="Live Mini Preview Artikel"
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
                >
                    <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-5 py-3.5">
                        <p className="text-xs font-semibold tracking-wider text-slate-600 uppercase">
                            Live Mini Preview
                        </p>
                        <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] leading-tight font-medium ${
                                data.is_published
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                    : 'border-amber-200 bg-amber-50 text-amber-800'
                            }`}
                        >
                            <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                    data.is_published
                                        ? 'bg-emerald-500'
                                        : 'bg-amber-500'
                                }`}
                                aria-hidden="true"
                            />
                            <span>
                                {data.is_published ? 'Published' : 'Draft'}
                            </span>
                        </span>
                    </div>

                    <div className="space-y-4 p-5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="text-slate-500">
                                Struktur Halaman Detail
                            </span>
                            <span className="inline-flex items-center rounded-md border border-sky-200 bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700">
                                {getArticleLayoutLabel(data.layout)}
                            </span>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-3.5">
                            {data.layout === 'hero_top' && (
                                <div className="space-y-3">
                                    {previewCoverBlock('aspect-[16/9] w-full')}
                                    {previewTextBlock}
                                </div>
                            )}

                            {data.layout === 'split_left' && (
                                <div className="grid grid-cols-12 items-start gap-3">
                                    <div className="col-span-5">
                                        {previewCoverBlock(
                                            'aspect-[4/5] w-full',
                                        )}
                                    </div>
                                    <div className="col-span-7">
                                        {previewTextBlock}
                                    </div>
                                </div>
                            )}

                            {data.layout === 'split_right' && (
                                <div className="grid grid-cols-12 items-start gap-3">
                                    <div className="col-span-7">
                                        {previewTextBlock}
                                    </div>
                                    <div className="col-span-5">
                                        {previewCoverBlock(
                                            'aspect-[4/5] w-full',
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
                            <p className="text-[11px] font-medium text-slate-500">
                                URL Publik Storefront
                            </p>
                            <p className="mt-0.5 truncate font-mono text-[11px] text-slate-700">
                                /whats-new/{previewSlug}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Kartu Aksi Simpan */}
                <section
                    aria-label="Aksi Penyimpanan"
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                    {errorCount > 0 && (
                        <div
                            role="alert"
                            className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700"
                        >
                            <AlertCircle
                                className="mt-0.5 h-4 w-4 shrink-0"
                                aria-hidden="true"
                            />
                            <span>
                                Terdapat{' '}
                                <strong className="tabular-nums">
                                    {errorCount}
                                </strong>{' '}
                                kolom yang perlu diperbaiki sebelum menyimpan.
                            </span>
                        </div>
                    )}

                    <div className="flex flex-col gap-2.5">
                        <Button
                            type="submit"
                            disabled={processing}
                            className="h-10 w-full rounded-xl bg-[#0C1E35] text-white shadow-xs transition-colors hover:bg-sky-700"
                        >
                            {processing ? (
                                <Spinner className="h-4 w-4" />
                            ) : (
                                <Save className="h-4 w-4" aria-hidden="true" />
                            )}
                            <span>
                                {processing
                                    ? 'Menyimpan...'
                                    : isEditing
                                      ? 'Simpan Perubahan'
                                      : 'Simpan Artikel'}
                            </span>
                        </Button>

                        <Button
                            asChild
                            variant="outline"
                            className="h-10 w-full rounded-xl border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                        >
                            <Link href={articlesIndex.url()}>Batal</Link>
                        </Button>
                    </div>
                </section>
            </aside>
        </form>
    );
}

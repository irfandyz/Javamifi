import { Head, Link, router } from '@inertiajs/react';
import {
    AlertTriangle,
    Cpu,
    Globe2,
    Package,
    Pencil,
    Plus,
    Power,
    RotateCcw,
    Search,
    Smartphone,
    Trash2,
    Wifi,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ProductTypeTile } from '@/components/admin/product-type-tile';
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
    create as createProduct,
    destroy,
    edit as editProduct,
    toggle,
} from '@/routes/admin/products';
import type { AdminProductItem, AdminProductsIndexProps } from '@/types/admin';
import {
    formatIdr,
    getRegionScopeLabel,
    isPackageProduct,
} from '@/types/storefront';

type ProductFilter =
    | 'all'
    | 'pocket_wifi'
    | 'esim'
    | 'javasim'
    | 'active'
    | 'inactive';

export default function AdminProductsIndex({
    products,
}: AdminProductsIndexProps) {
    const [activeFilter, setActiveFilter] = useState<ProductFilter>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [deletingProduct, setDeletingProduct] =
        useState<AdminProductItem | null>(null);
    const [togglingId, setTogglingId] = useState<number | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const counts = useMemo(
        () => ({
            all: products.length,
            pocket_wifi: products.filter((p) => p.type === 'pocket_wifi')
                .length,
            esim: products.filter((p) => p.type === 'esim').length,
            javasim: products.filter((p) => p.type === 'javasim').length,
            active: products.filter((p) => p.is_active).length,
            inactive: products.filter((p) => !p.is_active).length,
        }),
        [products],
    );

    const filteredProducts = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return products.filter((product) => {
            if (
                activeFilter === 'pocket_wifi' &&
                product.type !== 'pocket_wifi'
            ) {
                return false;
            }
            if (activeFilter === 'esim' && product.type !== 'esim') {
                return false;
            }
            if (activeFilter === 'javasim' && product.type !== 'javasim') {
                return false;
            }
            if (activeFilter === 'active' && !product.is_active) {
                return false;
            }
            if (activeFilter === 'inactive' && product.is_active) {
                return false;
            }

            if (query === '') {
                return true;
            }

            return (
                product.name.toLowerCase().includes(query) ||
                product.country.toLowerCase().includes(query) ||
                product.slug.toLowerCase().includes(query) ||
                product.quota_label.toLowerCase().includes(query)
            );
        });
    }, [products, activeFilter, searchQuery]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredProducts.length / pageSize),
    );
    const safeCurrentPage = Math.min(currentPage, totalPages);

    const paginatedProducts = useMemo(
        () =>
            filteredProducts.slice(
                (safeCurrentPage - 1) * pageSize,
                safeCurrentPage * pageSize,
            ),
        [filteredProducts, safeCurrentPage, pageSize],
    );

    const hasActiveFilters =
        activeFilter !== 'all' || searchQuery.trim() !== '';

    const handleFilterChange = (filter: ProductFilter) => {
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
        key: ProductFilter;
        label: string;
        count: number;
    }> = [
        { key: 'all', label: 'Semua', count: counts.all },
        { key: 'pocket_wifi', label: 'Pocket WiFi', count: counts.pocket_wifi },
        { key: 'esim', label: 'Java eSIM', count: counts.esim },
        { key: 'javasim', label: 'JavaSIM', count: counts.javasim },
        { key: 'active', label: 'Aktif', count: counts.active },
        { key: 'inactive', label: 'Nonaktif', count: counts.inactive },
    ];

    const handleToggle = (product: AdminProductItem) => {
        setTogglingId(product.id);
        router.patch(
            toggle.url(product.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => setTogglingId(null),
            },
        );
    };

    const handleConfirmDelete = () => {
        if (!deletingProduct) {
            return;
        }

        setIsDeleting(true);
        router.delete(destroy.url(deletingProduct.id), {
            preserveScroll: true,
            onFinish: () => {
                setIsDeleting(false);
                setDeletingProduct(null);
            },
        });
    };

    return (
        <AdminLayout
            title="Manajemen Produk"
            subtitle="Kelola katalog paket Java eSIM, Pocket WiFi & JavaSIM, tarif, dan visibilitas Storefront."
            actions={
                <Button
                    asChild
                    className="rounded-xl bg-sky-700 text-white shadow-xs hover:bg-sky-600"
                >
                    <Link href={createProduct.url()}>
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        <span>Tambah Produk</span>
                    </Link>
                </Button>
            }
        >
            <Head title="Manajemen Produk — Admin CMS" />

            {/* Unified Table Card: Command Header + Products Table */}
            <section
                aria-label="Daftar katalog produk"
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
                {/* Unified Command Header */}
                <div className="border-b border-slate-200 px-4 py-3">
                    <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
                        <div
                            className="flex flex-wrap items-center gap-1.5"
                            role="tablist"
                            aria-label="Filter produk"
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
                                    placeholder="Cari nama, negara, kuota..."
                                    aria-label="Cari produk"
                                    className="h-8 rounded-lg border-slate-200 pl-8 text-xs"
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

                {/* Products Table / Empty State */}
                {filteredProducts.length === 0 ? (
                    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-400">
                            <Package className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <h2 className="mt-4 font-display text-sm font-semibold text-slate-900">
                            {products.length === 0
                                ? 'Belum ada produk di katalog'
                                : 'Tidak ada produk yang cocok dengan filter'}
                        </h2>
                        <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                            {products.length === 0
                                ? 'Mulai tambahkan paket Java eSIM, Pocket WiFi, atau JavaSIM pertama agar tampil di Storefront.'
                                : 'Ubah kata kunci pencarian atau pilih tab filter lain untuk melihat daftar produk.'}
                        </p>
                        {products.length === 0 ? (
                            <Button
                                asChild
                                className="mt-4 rounded-xl bg-sky-700 text-white hover:bg-sky-600"
                            >
                                <Link href={createProduct.url()}>
                                    <Plus
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                    <span>Tambah Produk Pertama</span>
                                </Link>
                            </Button>
                        ) : (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={resetFilters}
                                className="mt-4 rounded-xl border-slate-200"
                            >
                                Reset Filter
                            </Button>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[860px] text-left text-[13px]">
                            <thead className="border-b border-slate-200 bg-slate-50/80">
                                <tr>
                                    <th className="px-4 py-2.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Produk
                                    </th>
                                    <th className="px-4 py-2.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Tipe & Wilayah
                                    </th>
                                    <th className="px-4 py-2.5 text-right text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Tarif & Deposit
                                    </th>
                                    <th className="px-4 py-2.5 text-center text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Pesanan
                                    </th>
                                    <th className="px-4 py-2.5 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Status
                                    </th>
                                    <th className="px-4 py-2.5 text-right text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {paginatedProducts.map((product) => {
                                    const isToggling =
                                        togglingId === product.id;
                                    const isPackage = isPackageProduct(product);

                                    return (
                                        <tr
                                            key={product.id}
                                            className="transition-colors hover:bg-sky-50/40"
                                        >
                                            <td className="px-4 py-2.5 align-middle">
                                                <div className="flex items-center gap-2.5">
                                                    <ProductTypeTile
                                                        type={product.type}
                                                    />
                                                    <div className="min-w-0">
                                                        <p className="text-[13px] leading-snug font-semibold text-slate-900">
                                                            {product.name}
                                                        </p>
                                                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] leading-tight text-slate-500">
                                                            <span>
                                                                {
                                                                    product.quota_label
                                                                }
                                                            </span>
                                                            <span aria-hidden="true">
                                                                •
                                                            </span>
                                                            <span className="font-mono text-[11px] text-slate-400">
                                                                /{product.slug}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-4 py-2.5 align-middle">
                                                <div className="flex flex-col gap-1">
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <span
                                                            className={`inline-flex w-fit items-center gap-1 rounded-md border px-1.5 py-0.5 text-[11px] leading-tight font-medium ${
                                                                product.type ===
                                                                'esim'
                                                                    ? 'border-sky-200 bg-sky-50 text-sky-700'
                                                                    : product.type ===
                                                                        'javasim'
                                                                      ? 'border-amber-200 bg-amber-50 text-amber-800'
                                                                      : 'border-slate-200 bg-slate-100 text-slate-700'
                                                            }`}
                                                        >
                                                            {product.type ===
                                                            'esim' ? (
                                                                <Smartphone
                                                                    className="h-3 w-3"
                                                                    aria-hidden="true"
                                                                />
                                                            ) : product.type ===
                                                              'javasim' ? (
                                                                <Cpu
                                                                    className="h-3 w-3"
                                                                    aria-hidden="true"
                                                                />
                                                            ) : (
                                                                <Wifi
                                                                    className="h-3 w-3"
                                                                    aria-hidden="true"
                                                                />
                                                            )}
                                                            <span>
                                                                {product.type ===
                                                                'esim'
                                                                    ? 'Java eSIM'
                                                                    : product.type ===
                                                                        'javasim'
                                                                      ? 'JavaSIM'
                                                                      : 'Pocket WiFi'}
                                                            </span>
                                                        </span>
                                                        {product.specs
                                                            ?.tier && (
                                                            <span className="inline-flex w-fit items-center rounded-md border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[11px] leading-tight font-semibold text-amber-800">
                                                                {
                                                                    product
                                                                        .specs
                                                                        .tier
                                                                }
                                                            </span>
                                                        )}
                                                    </div>
                                                    <span className="inline-flex items-center gap-1 text-[11px] leading-tight text-slate-500">
                                                        <Globe2
                                                            className="h-3 w-3 shrink-0 text-slate-400"
                                                            aria-hidden="true"
                                                        />
                                                        <span>
                                                            {product.country} (
                                                            {getRegionScopeLabel(
                                                                product.region_scope,
                                                            )}
                                                            )
                                                        </span>
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-4 py-2.5 text-right align-middle tabular-nums">
                                                <p className="text-[13px] leading-snug font-semibold text-slate-900">
                                                    {formatIdr(
                                                        product.price_per_day_idr,
                                                    )}
                                                    <span className="text-[11px] font-normal text-slate-500">
                                                        {isPackage
                                                            ? '/paket'
                                                            : '/hari'}
                                                    </span>
                                                </p>
                                                <p className="mt-0.5 text-[11px] leading-tight text-slate-500">
                                                    {isPackage
                                                        ? product.specs
                                                              ?.validity_days
                                                            ? `${product.specs.validity_days} hari • Beli putus`
                                                            : 'Beli putus • Tanpa deposit'
                                                        : product.deposit_idr >
                                                            0
                                                          ? `Min. ${product.specs?.min_days ?? 3} hr • Deposit ${formatIdr(product.deposit_idr)}`
                                                          : 'Tanpa deposit'}
                                                </p>
                                            </td>

                                            <td className="px-4 py-2.5 text-center align-middle">
                                                <span className="inline-flex min-w-7 items-center justify-center rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-xs font-semibold text-slate-700 tabular-nums">
                                                    {product.orders_count}
                                                </span>
                                            </td>

                                            <td className="px-4 py-2.5 align-middle">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] leading-tight font-medium ${
                                                        product.is_active
                                                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                                            : 'border-slate-200 bg-slate-100 text-slate-600'
                                                    }`}
                                                >
                                                    <span
                                                        className={`h-1.5 w-1.5 rounded-full ${
                                                            product.is_active
                                                                ? 'bg-emerald-500'
                                                                : 'bg-slate-400'
                                                        }`}
                                                        aria-hidden="true"
                                                    />
                                                    <span>
                                                        {product.is_active
                                                            ? 'Aktif'
                                                            : 'Nonaktif'}
                                                    </span>
                                                </span>
                                            </td>

                                            <td className="px-4 py-2.5 align-middle">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <Link
                                                        href={editProduct.url(
                                                            product.id,
                                                        )}
                                                        title="Edit produk"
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
                                                                product,
                                                            )
                                                        }
                                                        disabled={isToggling}
                                                        title={
                                                            product.is_active
                                                                ? 'Nonaktifkan produk'
                                                                : 'Aktifkan produk'
                                                        }
                                                        className={`inline-flex h-7 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors disabled:opacity-60 ${
                                                            product.is_active
                                                                ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                                                                : 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                                                        }`}
                                                    >
                                                        {isToggling ? (
                                                            <Spinner className="h-3.5 w-3.5" />
                                                        ) : (
                                                            <Power
                                                                className="h-3.5 w-3.5"
                                                                aria-hidden="true"
                                                            />
                                                        )}
                                                        <span>
                                                            {product.is_active
                                                                ? 'Nonaktifkan'
                                                                : 'Aktifkan'}
                                                        </span>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setDeletingProduct(
                                                                product,
                                                            )
                                                        }
                                                        title="Hapus produk"
                                                        aria-label={`Hapus ${product.name}`}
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
                    totalItems={filteredProducts.length}
                    pageSize={pageSize}
                    onPageChange={setCurrentPage}
                    onPageSizeChange={handlePageSizeChange}
                    itemLabel="produk"
                />
            </section>

            {/* Delete Confirmation Modal */}
            <Dialog
                open={deletingProduct !== null}
                onOpenChange={(open) => {
                    if (!open && !isDeleting) {
                        setDeletingProduct(null);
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
                            Hapus Produk?
                        </DialogTitle>
                        <DialogDescription className="text-sm leading-relaxed text-slate-600">
                            Anda akan menghapus{' '}
                            <span className="font-semibold text-slate-900">
                                {deletingProduct?.name}
                            </span>{' '}
                            secara permanen dari katalog.
                            {deletingProduct &&
                                deletingProduct.orders_count > 0 && (
                                    <span className="mt-2 block rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                                        Produk ini memiliki{' '}
                                        <strong className="tabular-nums">
                                            {deletingProduct.orders_count}
                                        </strong>{' '}
                                        riwayat pesanan. Penghapusan akan
                                        ditolak demi menjaga integritas data —
                                        gunakan tombol Nonaktifkan sebagai
                                        gantinya.
                                    </span>
                                )}
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="mt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeletingProduct(null)}
                            disabled={isDeleting}
                            className="rounded-xl border-slate-200"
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

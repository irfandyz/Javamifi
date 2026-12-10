import { Head, router } from '@inertiajs/react';
import {
    AlertTriangle,
    Cpu,
    Globe2,
    Package,
    Pencil,
    Plus,
    Power,
    Search,
    Smartphone,
    Trash2,
    Wifi,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { ProductFormModal } from '@/components/admin/product-form-modal';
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
import { destroy, toggle } from '@/routes/admin/products';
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
    const [formOpen, setFormOpen] = useState(false);
    const [editingProduct, setEditingProduct] =
        useState<AdminProductItem | null>(null);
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

    const openCreateModal = () => {
        setEditingProduct(null);
        setFormOpen(true);
    };

    const openEditModal = (product: AdminProductItem) => {
        setEditingProduct(product);
        setFormOpen(true);
    };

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
                    type="button"
                    onClick={openCreateModal}
                    className="rounded-xl bg-sky-700 text-white shadow-xs hover:bg-sky-600"
                >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Tambah Produk</span>
                </Button>
            }
        >
            <Head title="Manajemen Produk — Admin CMS" />

            {/* Filter Bar + Search */}
            <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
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
                                onClick={() => setActiveFilter(tab.key)}
                                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-colors ${
                                    isSelected
                                        ? 'bg-[#0C1E35] text-white'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                                }`}
                            >
                                <span>{tab.label}</span>
                                <span
                                    className={`rounded-full px-1.5 py-0.5 text-[10px] tabular-nums ${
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

                <div className="relative w-full lg:w-72">
                    <Search
                        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                        aria-hidden="true"
                    />
                    <Input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cari nama, negara, kuota..."
                        aria-label="Cari produk"
                        className="h-9 rounded-xl border-slate-200 pl-9 text-sm"
                    />
                </div>
            </section>

            {/* Products Table */}
            <section className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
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
                                type="button"
                                onClick={openCreateModal}
                                className="mt-4 rounded-xl bg-sky-700 text-white hover:bg-sky-600"
                            >
                                <Plus className="h-4 w-4" aria-hidden="true" />
                                <span>Tambah Produk Pertama</span>
                            </Button>
                        ) : (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    setActiveFilter('all');
                                    setSearchQuery('');
                                }}
                                className="mt-4 rounded-xl border-slate-200"
                            >
                                Reset Filter
                            </Button>
                        )}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[860px] text-left text-sm">
                            <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-medium tracking-wider text-slate-500 uppercase">
                                <tr>
                                    <th className="px-5 py-3">Produk</th>
                                    <th className="px-5 py-3">
                                        Tipe & Wilayah
                                    </th>
                                    <th className="px-5 py-3 text-right">
                                        Tarif & Deposit
                                    </th>
                                    <th className="px-5 py-3 text-center">
                                        Pesanan
                                    </th>
                                    <th className="px-5 py-3">Status</th>
                                    <th className="px-5 py-3 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredProducts.map((product) => {
                                    const isToggling =
                                        togglingId === product.id;
                                    const isPackage = isPackageProduct(product);

                                    return (
                                        <tr
                                            key={product.id}
                                            className="transition-colors hover:bg-slate-50/70"
                                        >
                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-slate-900">
                                                    {product.name}
                                                </p>
                                                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                                    <span>
                                                        {product.quota_label}
                                                    </span>
                                                    <span aria-hidden="true">
                                                        •
                                                    </span>
                                                    <span className="font-mono text-[11px] text-slate-400">
                                                        /{product.slug}
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex flex-col gap-1">
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <span
                                                            className={`inline-flex w-fit items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${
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
                                                            <span className="inline-flex w-fit items-center rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                                                                {
                                                                    product
                                                                        .specs
                                                                        .tier
                                                                }
                                                            </span>
                                                        )}
                                                    </div>
                                                    <span className="inline-flex items-center gap-1 text-xs text-slate-600">
                                                        <Globe2
                                                            className="h-3.5 w-3.5 text-slate-400"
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

                                            <td className="px-5 py-4 text-right tabular-nums">
                                                <p className="font-semibold text-slate-900">
                                                    {formatIdr(
                                                        product.price_per_day_idr,
                                                    )}
                                                    <span className="text-xs font-normal text-slate-500">
                                                        {isPackage
                                                            ? '/paket'
                                                            : '/hari'}
                                                    </span>
                                                </p>
                                                <p className="mt-0.5 text-xs text-slate-500">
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

                                            <td className="px-5 py-4 text-center">
                                                <span className="inline-flex min-w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-semibold text-slate-700 tabular-nums">
                                                    {product.orders_count}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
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

                                            <td className="px-5 py-4">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openEditModal(
                                                                product,
                                                            )
                                                        }
                                                        title="Edit produk"
                                                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-sky-300 hover:text-sky-700"
                                                    >
                                                        <Pencil
                                                            className="h-3.5 w-3.5"
                                                            aria-hidden="true"
                                                        />
                                                        <span>Edit</span>
                                                    </button>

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
                                                        className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors disabled:opacity-60 ${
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
                                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-white text-rose-600 transition-colors hover:bg-rose-50 hover:text-rose-700"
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
            </section>

            {/* Create / Edit Modal */}
            <ProductFormModal
                open={formOpen}
                onOpenChange={setFormOpen}
                product={editingProduct}
            />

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

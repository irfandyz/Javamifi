import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { ProductForm } from '@/components/admin/product-form';
import { Button } from '@/components/ui/button';
import AdminLayout from '@/layouts/admin-layout';
import { index as productsIndex } from '@/routes/admin/products';

export default function AdminProductCreate() {
    return (
        <AdminLayout
            title="Tambah Produk Baru"
            subtitle="Tambahkan paket Java eSIM, Pocket WiFi, atau JavaSIM baru ke katalog Storefront JavaMifi Connect."
            actions={
                <Button
                    asChild
                    variant="outline"
                    className="rounded-xl border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                >
                    <Link href={productsIndex.url()}>
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        <span>Kembali ke Daftar Produk</span>
                    </Link>
                </Button>
            }
        >
            <Head title="Tambah Produk — Admin CMS" />
            <ProductForm mode="create" />
        </AdminLayout>
    );
}

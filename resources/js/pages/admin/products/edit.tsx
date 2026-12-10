import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { ProductForm } from '@/components/admin/product-form';
import { Button } from '@/components/ui/button';
import AdminLayout from '@/layouts/admin-layout';
import { index as productsIndex } from '@/routes/admin/products';
import type { AdminProductEditProps } from '@/types/admin';

export default function AdminProductEdit({ product }: AdminProductEditProps) {
    return (
        <AdminLayout
            title={`Edit: ${product.name}`}
            subtitle="Perbarui detail produk, skema harga, atau spesifikasi teknis. Kebijakan deposit terkunci otomatis berdasarkan pilar produk."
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
            <Head title={`Edit ${product.name} — Admin CMS`} />
            <ProductForm mode="edit" product={product} />
        </AdminLayout>
    );
}

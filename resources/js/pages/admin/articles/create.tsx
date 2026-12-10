import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { ArticleForm } from '@/components/admin/article-form';
import { Button } from '@/components/ui/button';
import AdminLayout from '@/layouts/admin-layout';
import { index as articlesIndex } from '@/routes/admin/articles';

export default function AdminArticleCreate() {
    return (
        <AdminLayout
            title="Tulis Artikel Baru"
            subtitle="Publikasikan panduan perjalanan, tips aktivasi eSIM, atau pengumuman terbaru ke section What's New Storefront."
            actions={
                <Button
                    asChild
                    variant="outline"
                    className="rounded-xl border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                >
                    <Link href={articlesIndex.url()}>
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        <span>Kembali ke Daftar Artikel</span>
                    </Link>
                </Button>
            }
        >
            <Head title="Tulis Artikel — Admin CMS" />
            <ArticleForm mode="create" />
        </AdminLayout>
    );
}

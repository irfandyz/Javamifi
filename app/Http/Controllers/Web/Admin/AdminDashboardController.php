<?php

namespace App\Http\Controllers\Web\Admin;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\AutomationLog;
use App\Models\Order;
use App\Models\Product;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    /**
     * Display the Admin CMS overview dashboard with aggregate metrics and recent orders.
     */
    public function index(): Response
    {
        $orderStats = Order::query()
            ->toBase()
            ->selectRaw("
                COUNT(*) AS total_orders,
                SUM(CASE WHEN payment_status = 'PAID' THEN 1 ELSE 0 END) AS paid_orders,
                SUM(CASE WHEN fulfillment_status = 'FULFILLED' THEN 1 ELSE 0 END) AS fulfilled_orders,
                COALESCE(SUM(CASE WHEN payment_status = 'PAID' THEN total_idr ELSE 0 END), 0) AS total_revenue_idr
            ")
            ->first();

        $productStats = Product::query()
            ->toBase()
            ->selectRaw('
                COUNT(*) AS total_products,
                SUM(CASE WHEN is_active = true THEN 1 ELSE 0 END) AS active_products
            ')
            ->first();

        $articleStats = Article::query()
            ->toBase()
            ->selectRaw('
                COUNT(*) AS total_articles,
                SUM(CASE WHEN is_published = true THEN 1 ELSE 0 END) AS published_articles
            ')
            ->first();

        $totalArticles = (int) ($articleStats?->total_articles ?? 0);
        $publishedArticles = (int) ($articleStats?->published_articles ?? 0);

        $metrics = [
            'total_orders' => (int) ($orderStats?->total_orders ?? 0),
            'paid_orders' => (int) ($orderStats?->paid_orders ?? 0),
            'fulfilled_orders' => (int) ($orderStats?->fulfilled_orders ?? 0),
            'total_revenue_idr' => (int) ($orderStats?->total_revenue_idr ?? 0),
            'active_products' => (int) ($productStats?->active_products ?? 0),
            'total_products' => (int) ($productStats?->total_products ?? 0),
            'failed_automations' => AutomationLog::query()->where('status', 'failed')->count(),
            'published_articles' => $publishedArticles,
            'draft_articles' => max(0, $totalArticles - $publishedArticles),
            'total_articles' => $totalArticles,
        ];

        $recentOrders = Order::query()
            ->with('product:id,name')
            ->latest('id')
            ->limit(5)
            ->get()
            ->map(static fn (Order $order): array => [
                'id' => $order->id,
                'order_code' => $order->order_code,
                'customer_name' => $order->customer_name,
                'product_type' => $order->product_type,
                'product_name' => $order->product?->name ?? 'Produk JavaMifi',
                'total_idr' => $order->total_idr,
                'payment_status' => $order->payment_status,
                'fulfillment_status' => $order->fulfillment_status,
                'created_at' => $order->created_at?->toIso8601String(),
            ])
            ->values()
            ->all();

        $recentArticles = Article::query()
            ->latest('id')
            ->limit(3)
            ->get([
                'id',
                'title',
                'slug',
                'category',
                'cover_image',
                'layout',
                'is_published',
                'published_at',
                'created_at',
            ])
            ->map(static fn (Article $article): array => [
                'id' => $article->id,
                'title' => $article->title,
                'slug' => $article->slug,
                'category' => $article->category,
                'cover_image_url' => $article->resolveCoverImageUrl(),
                'layout' => $article->layout,
                'is_published' => $article->is_published,
                'published_at' => $article->published_at?->toIso8601String(),
                'created_at' => $article->created_at?->toIso8601String(),
            ])
            ->values()
            ->all();

        return Inertia::render('admin/dashboard', [
            'metrics' => $metrics,
            'recentOrders' => $recentOrders,
            'recentArticles' => $recentArticles,
        ]);
    }
}

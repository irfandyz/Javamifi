<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\Order;
use App\Models\Product;
use App\Services\StorefrontCacheService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StorefrontController extends Controller
{
    public function __construct(
        private readonly StorefrontCacheService $storefrontCacheService,
    ) {}

    public function index(): Response
    {
        return Inertia::render('storefront/index', [
            'products' => $this->storefrontCacheService->getActiveProducts(),
            'articles' => $this->storefrontCacheService->getPublishedArticles(12),
        ]);
    }

    public function articleShow(Request $request, Article $article): Response
    {
        if (! $article->is_published && ! $request->user()?->is_admin) {
            abort(404);
        }

        $relatedArticles = Article::query()
            ->published()
            ->where('id', '!=', $article->id)
            ->limit(3)
            ->get()
            ->map(fn (Article $relatedArticle): array => $this->storefrontCacheService->serializeArticleSummary($relatedArticle))
            ->values()
            ->all();

        return Inertia::render('storefront/article-show', [
            'article' => [
                ...$this->storefrontCacheService->serializeArticleSummary($article),
                'content' => $article->content,
                'is_published' => $article->is_published,
            ],
            'relatedArticles' => $relatedArticles,
        ]);
    }

    public function pocketWifi(Request $request): Response
    {
        return Inertia::render('storefront/pocket-wifi', [
            'products' => $this->storefrontCacheService->getActiveProducts('pocket_wifi'),
            'initialSearch' => $request->string('q')->toString(),
        ]);
    }

    public function esim(Request $request): Response
    {
        return Inertia::render('storefront/esim', [
            'products' => $this->storefrontCacheService->getActiveProducts('esim'),
            'initialSearch' => $request->string('q')->toString(),
        ]);
    }

    public function javasim(Request $request): Response
    {
        return Inertia::render('storefront/javasim', [
            'products' => $this->storefrontCacheService->getActiveProducts('javasim'),
            'initialSearch' => $request->string('q')->toString(),
        ]);
    }

    public function checkout(Product $product): Response
    {
        if (! $product->is_active) {
            abort(404);
        }

        return Inertia::render('storefront/checkout', [
            'product' => $product,
            'dokuCheckoutScriptUrl' => config('services.doku.is_production')
                ? 'https://jokul.doku.com/jokul-checkout-js/v1/jokul-checkout-1.0.0.js'
                : 'https://sandbox.doku.com/jokul-checkout-js/v1/jokul-checkout-1.0.0.js',
        ]);
    }

    public function track(): Response
    {
        return Inertia::render('storefront/track');
    }

    public function orderStatus(string $orderCode): Response
    {
        $order = Order::query()
            ->with('product')
            ->where('order_code', $orderCode)
            ->first();

        $orderPayload = $order instanceof Order
            ? $order->toPublicStatusArray()
            : null;

        return Inertia::render('storefront/order-status', [
            'order' => $orderPayload,
            'orderCode' => $orderCode,
            'dokuCheckoutScriptUrl' => config('services.doku.is_production')
                ? 'https://jokul.doku.com/jokul-checkout-js/v1/jokul-checkout-1.0.0.js'
                : 'https://sandbox.doku.com/jokul-checkout-js/v1/jokul-checkout-1.0.0.js',
        ]);
    }
}

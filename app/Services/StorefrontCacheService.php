<?php

namespace App\Services;

use App\Models\Article;
use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Cache;

class StorefrontCacheService
{
    private const int CACHE_TTL_SECONDS = 3600;

    public const string PRODUCTS_ALL_CACHE_KEY = 'storefront.products.all';

    public const string PRODUCTS_POCKET_WIFI_CACHE_KEY = 'storefront.products.pocket_wifi';

    public const string PRODUCTS_ESIM_CACHE_KEY = 'storefront.products.esim';

    public const string PRODUCTS_JAVASIM_CACHE_KEY = 'storefront.products.javasim';

    public const string ARTICLES_PUBLISHED_CACHE_KEY = 'storefront.articles.published';

    /**
     * Cache key mapping for active storefront product listings.
     *
     * @var array<string, string>
     */
    private const array PRODUCT_CACHE_KEYS = [
        'all' => self::PRODUCTS_ALL_CACHE_KEY,
        'pocket_wifi' => self::PRODUCTS_POCKET_WIFI_CACHE_KEY,
        'esim' => self::PRODUCTS_ESIM_CACHE_KEY,
        'javasim' => self::PRODUCTS_JAVASIM_CACHE_KEY,
    ];

    /**
     * Fetch active storefront products, optionally filtered by product type, cached for 1 hour.
     *
     * Cached as plain arrays so entries remain compatible with Laravel 13's
     * default `cache.serializable_classes = false` security setting.
     *
     * @return list<array<string, mixed>>
     */
    public function getActiveProducts(?string $type = null): array
    {
        $cacheKey = $type === null
            ? self::PRODUCTS_ALL_CACHE_KEY
            : (self::PRODUCT_CACHE_KEYS[$type] ?? "storefront.products.{$type}");

        /** @var list<array<string, mixed>> $products */
        $products = Cache::remember(
            $cacheKey,
            self::CACHE_TTL_SECONDS,
            static fn (): array => Product::query()
                ->active()
                ->when($type !== null, static fn (Builder $query): Builder => $query->where('type', $type))
                ->orderBy('id')
                ->get([
                    'id',
                    'name',
                    'slug',
                    'type',
                    'country',
                    'region_scope',
                    'quota_label',
                    'price_per_day_idr',
                    'deposit_idr',
                    'description',
                    'specs',
                    'is_active',
                ])
                ->values()
                ->toArray()
        );

        return $products;
    }

    /**
     * Fetch published article summaries for the storefront, cached for 1 hour.
     *
     * @return list<array{
     *     id: int,
     *     title: string,
     *     slug: string,
     *     category: string,
     *     excerpt: string,
     *     layout: string,
     *     cover_image_url: string|null,
     *     published_at: string|null
     * }>
     */
    public function getPublishedArticles(int $limit = 12): array
    {
        /** @var list<array{id: int, title: string, slug: string, category: string, excerpt: string, layout: string, cover_image_url: string|null, published_at: string|null}> $articles */
        $articles = Cache::remember(
            self::ARTICLES_PUBLISHED_CACHE_KEY,
            self::CACHE_TTL_SECONDS,
            fn (): array => Article::query()
                ->published()
                ->limit($limit)
                ->get([
                    'id',
                    'title',
                    'slug',
                    'category',
                    'excerpt',
                    'cover_image',
                    'layout',
                    'published_at',
                ])
                ->map(fn (Article $article): array => $this->serializeArticleSummary($article))
                ->values()
                ->all()
        );

        return $articles;
    }

    /**
     * Invalidate all cached storefront product catalog keys.
     */
    public function forgetProducts(): void
    {
        foreach (self::PRODUCT_CACHE_KEYS as $cacheKey) {
            Cache::forget($cacheKey);
        }
    }

    /**
     * Invalidate the cached published storefront articles list.
     */
    public function forgetArticles(): void
    {
        Cache::forget(self::ARTICLES_PUBLISHED_CACHE_KEY);
    }

    /**
     * Serialize an Article model summary for Storefront Inertia props.
     *
     * @return array{
     *     id: int,
     *     title: string,
     *     slug: string,
     *     category: string,
     *     excerpt: string,
     *     layout: string,
     *     cover_image_url: string|null,
     *     published_at: string|null
     * }
     */
    public function serializeArticleSummary(Article $article): array
    {
        return [
            'id' => $article->id,
            'title' => $article->title,
            'slug' => $article->slug,
            'category' => $article->category,
            'excerpt' => $article->excerpt,
            'layout' => $article->layout,
            'cover_image_url' => $article->resolveCoverImageUrl(),
            'published_at' => $article->published_at?->toIso8601String(),
        ];
    }
}

<?php

namespace App\Models;

use App\Services\StorefrontCacheService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;

/**
 * @property int $id
 * @property string $title
 * @property string $slug
 * @property string $category
 * @property string $excerpt
 * @property string $content
 * @property string|null $cover_image
 * @property string $layout
 * @property bool $is_published
 * @property Carbon|null $published_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Article extends Model
{
    public const string LAYOUT_HERO_TOP = 'hero_top';

    public const string LAYOUT_SPLIT_LEFT = 'split_left';

    public const string LAYOUT_SPLIT_RIGHT = 'split_right';

    /**
     * Supported article detail page layouts.
     *
     * @var list<string>
     */
    public const array LAYOUTS = [
        self::LAYOUT_HERO_TOP,
        self::LAYOUT_SPLIT_LEFT,
        self::LAYOUT_SPLIT_RIGHT,
    ];

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'title',
        'slug',
        'category',
        'excerpt',
        'content',
        'cover_image',
        'layout',
        'is_published',
        'published_at',
    ];

    /**
     * Register model event hooks for storefront article cache invalidation.
     */
    protected static function booted(): void
    {
        static::saved(static function (): void {
            app(StorefrontCacheService::class)->forgetArticles();
        });

        static::deleted(static function (): void {
            app(StorefrontCacheService::class)->forgetArticles();
        });
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_published' => 'boolean',
            'published_at' => 'datetime',
        ];
    }

    /**
     * Scope a query to only include published articles ordered from newest to oldest.
     *
     * @param  Builder<Article>  $query
     */
    public function scopePublished(Builder $query): void
    {
        $query
            ->where('is_published', true)
            ->orderByDesc('published_at')
            ->orderByDesc('id');
    }

    /**
     * Determine whether the stored cover image points to a local public disk file.
     */
    public function isLocalStorageImage(): bool
    {
        if (! is_string($this->cover_image) || trim($this->cover_image) === '') {
            return false;
        }

        $coverImage = trim($this->cover_image);

        return ! str_starts_with($coverImage, 'http://')
            && ! str_starts_with($coverImage, 'https://')
            && ! str_starts_with($coverImage, '/');
    }

    /**
     * Resolve the public URL for the article cover image, if present.
     */
    public function resolveCoverImageUrl(): ?string
    {
        if (! is_string($this->cover_image) || trim($this->cover_image) === '') {
            return null;
        }

        $coverImage = trim($this->cover_image);

        if (! $this->isLocalStorageImage()) {
            return $coverImage;
        }

        return Storage::disk('public')->url($coverImage);
    }
}

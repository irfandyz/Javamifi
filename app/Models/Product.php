<?php

namespace App\Models;

use App\Services\StorefrontCacheService;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $name
 * @property string $slug
 * @property string $type
 * @property string $country
 * @property string $region_scope
 * @property string $quota_label
 * @property int $price_per_day_idr
 * @property int $deposit_idr
 * @property string $description
 * @property array<string, mixed>|null $specs
 * @property bool $is_active
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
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
])]
class Product extends Model
{
    /**
     * Register model event hooks for storefront catalog cache invalidation.
     */
    protected static function booted(): void
    {
        static::saved(static function (): void {
            app(StorefrontCacheService::class)->forgetProducts();
        });

        static::deleted(static function (): void {
            app(StorefrontCacheService::class)->forgetProducts();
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
            'price_per_day_idr' => 'integer',
            'deposit_idr' => 'integer',
            'specs' => 'array',
            'is_active' => 'boolean',
        ];
    }

    /**
     * Get the orders associated with this product.
     *
     * @return HasMany<Order, $this>
     */
    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    /**
     * Scope a query to only include active products.
     *
     * @param  Builder<Product>  $query
     */
    public function scopeActive(Builder $query): void
    {
        $query->where('is_active', true);
    }
}

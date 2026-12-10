<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Product;
use Illuminate\Support\Str;
use InvalidArgumentException;

class OrderPricingService
{
    public const int POCKET_WIFI_DEPOSIT_IDR = 500000;

    public const int POCKET_WIFI_MIN_DAYS = 3;

    /**
     * Determine whether the product uses flat one-time package pricing instead of daily rental pricing.
     */
    public function isPackagePricing(Product $product): bool
    {
        return in_array($product->type, ['esim', 'javasim'], true)
            && (($product->specs['pricing_mode'] ?? 'package') === 'package');
    }

    /**
     * Calculate order subtotal, refundable deposit, and grand total in IDR.
     *
     * @return array{subtotal_idr: int, deposit_idr: int, total_idr: int}
     */
    public function calculate(Product $product, int $durationDays): array
    {
        if ($durationDays < 1) {
            throw new InvalidArgumentException('Duration days must be at least 1.');
        }

        if ($this->isPackagePricing($product)) {
            $subtotalIdr = $product->price_per_day_idr;
            $depositIdr = 0;
        } else {
            $subtotalIdr = $product->price_per_day_idr * $durationDays;
            $depositIdr = $product->type === 'pocket_wifi'
                ? self::POCKET_WIFI_DEPOSIT_IDR
                : 0;
        }

        $totalIdr = $subtotalIdr + $depositIdr;

        return [
            'subtotal_idr' => $subtotalIdr,
            'deposit_idr' => $depositIdr,
            'total_idr' => $totalIdr,
        ];
    }

    /**
     * Generate a unique, non-predictable order code in JM-YYYYMMDD-XXXXXX format.
     */
    public function generateOrderCode(): string
    {
        do {
            $orderCode = 'JM-'.now()->format('Ymd').'-'.Str::upper(Str::random(6));
        } while (Order::query()->where('order_code', $orderCode)->exists());

        return $orderCode;
    }
}

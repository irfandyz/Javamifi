<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $order_code
 * @property int $product_id
 * @property string $product_type
 * @property string $customer_name
 * @property string $customer_email
 * @property string $customer_whatsapp
 * @property Carbon $departure_date
 * @property int $duration_days
 * @property string $delivery_method
 * @property string|null $delivery_address
 * @property string $currency_code
 * @property string $exchange_rate
 * @property int $subtotal_idr
 * @property int $deposit_idr
 * @property int $total_idr
 * @property string $payment_status
 * @property string|null $payment_method
 * @property array<string, mixed>|null $payment_details
 * @property string $fulfillment_status
 * @property string|null $fulfillment_code
 * @property string|null $snap_token
 * @property string|null $midtrans_transaction_id
 * @property Carbon|null $paid_at
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'order_code',
    'product_id',
    'product_type',
    'customer_name',
    'customer_email',
    'customer_whatsapp',
    'departure_date',
    'duration_days',
    'delivery_method',
    'delivery_address',
    'currency_code',
    'exchange_rate',
    'subtotal_idr',
    'deposit_idr',
    'total_idr',
    'payment_status',
    'payment_method',
    'payment_details',
    'fulfillment_status',
    'fulfillment_code',
    'snap_token',
    'midtrans_transaction_id',
    'paid_at',
])]
class Order extends Model
{
    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'departure_date' => 'date',
            'duration_days' => 'integer',
            'exchange_rate' => 'decimal:6',
            'subtotal_idr' => 'integer',
            'deposit_idr' => 'integer',
            'total_idr' => 'integer',
            'payment_details' => 'array',
            'paid_at' => 'datetime',
        ];
    }

    /**
     * Get the product ordered.
     *
     * @return BelongsTo<Product, $this>
     */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    /**
     * Get the automation logs associated with this order.
     *
     * @return HasMany<AutomationLog, $this>
     */
    public function automationLogs(): HasMany
    {
        return $this->hasMany(AutomationLog::class);
    }

    /**
     * Return a privacy-masked version of the customer email for public status display.
     */
    public function maskedCustomerEmail(): string
    {
        $email = trim($this->customer_email);

        if ($email === '' || ! str_contains($email, '@')) {
            return '***';
        }

        [$local, $domain] = explode('@', $email, 2);
        $localLength = mb_strlen($local);

        if ($localLength <= 2) {
            $visibleLocal = mb_substr($local, 0, 1).'***';
        } else {
            $visiblePrefix = mb_substr($local, 0, min(3, $localLength - 1));
            $visibleLocal = $visiblePrefix.'***';
        }

        return "{$visibleLocal}@{$domain}";
    }

    /**
     * Build the privacy-safe public status payload without exposing sensitive fulfillment codes or PII.
     *
     * @return array{
     *     order_code: string,
     *     product_name: string,
     *     product_type: string,
     *     country: string,
     *     departure_date: string,
     *     duration_days: int,
     *     delivery_method: string,
     *     subtotal_idr: int,
     *     deposit_idr: int,
     *     total_idr: int,
     *     payment_status: string,
     *     payment_method: string|null,
     *     payment_details: array<string, mixed>|null,
     *     fulfillment_status: string,
     *     paid_at: string|null,
     *     masked_email: string
     * }
     */
    public function toPublicStatusArray(): array
    {
        $this->loadMissing('product');

        return [
            'order_code' => $this->order_code,
            'product_name' => $this->product?->name ?? '',
            'product_type' => $this->product_type,
            'country' => $this->product?->country ?? '',
            'departure_date' => $this->departure_date->format('Y-m-d'),
            'duration_days' => $this->duration_days,
            'delivery_method' => $this->delivery_method,
            'subtotal_idr' => $this->subtotal_idr,
            'deposit_idr' => $this->deposit_idr,
            'total_idr' => $this->total_idr,
            'payment_status' => $this->payment_status,
            'payment_method' => $this->payment_method,
            'payment_details' => $this->payment_status === 'PENDING' ? $this->payment_details : null,
            'fulfillment_status' => $this->fulfillment_status,
            'paid_at' => $this->paid_at?->toIso8601String(),
            'masked_email' => $this->maskedCustomerEmail(),
        ];
    }
}

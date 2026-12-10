<?php

use App\Models\Order;
use App\Models\Product;
use Inertia\Testing\AssertableInertia as Assert;

function createOrderForPrivacyTest(array $overrides = []): Order
{
    static $seq = 1;
    $id = $seq++;

    $product = Product::query()->create([
        'name' => "Java eSIM Jepang {$id}",
        'slug' => "java-esim-privacy-{$id}",
        'type' => 'esim',
        'country' => 'Jepang',
        'region_scope' => 'single',
        'quota_label' => 'Unlimited FUP 1GB/hari',
        'price_per_day_idr' => 99000,
        'deposit_idr' => 0,
        'description' => 'Paket eSIM Jepang.',
        'specs' => ['pricing_mode' => 'package', 'validity_days' => 7],
        'is_active' => true,
    ]);

    return Order::query()->create([
        'order_code' => sprintf('JM-20261210-PRV%03d', $id),
        'product_id' => $product->id,
        'product_type' => 'esim',
        'customer_name' => 'Irfan Aziz',
        'customer_email' => 'irfandyzize@gmail.com',
        'customer_whatsapp' => '081234567890',
        'departure_date' => now()->addDays(5)->toDateString(),
        'duration_days' => 7,
        'delivery_method' => 'digital',
        'delivery_address' => 'Jl. Sudirman No. 10, Jakarta',
        'currency_code' => 'IDR',
        'exchange_rate' => 1,
        'subtotal_idr' => 99000,
        'deposit_idr' => 0,
        'total_idr' => 99000,
        'payment_status' => 'PAID',
        'payment_method' => 'VIRTUAL_ACCOUNT_BCA',
        'payment_details' => [
            'mode' => 'direct_va',
            'va_number' => '19008123456789',
            'expired_at' => '20261211150000',
            'how_to_pay_page' => 'https://sandbox.doku.com/how-to-pay',
            'payment_url' => null,
        ],
        'fulfillment_status' => 'FULFILLED',
        'fulfillment_code' => 'LPA:1$rsp.javamifi.com$ACT-SECRET99',
        'paid_at' => now(),
        ...$overrides,
    ]);
}

test('public order status API hides fulfillment code, payment details, and raw PII once paid', function () {
    $order = createOrderForPrivacyTest();

    $response = $this->getJson(route('api.v1.orders.status', ['order_code' => $order->order_code]))
        ->assertOk()
        ->assertJsonPath('status', 'success')
        ->assertJsonPath('data.order_code', $order->order_code)
        ->assertJsonPath('data.payment_status', 'PAID')
        ->assertJsonPath('data.fulfillment_status', 'FULFILLED')
        ->assertJsonPath('data.masked_email', 'irf***@gmail.com')
        ->assertJsonPath('data.payment_details', null)
        ->assertJsonMissingPath('data.fulfillment_code')
        ->assertJsonMissingPath('data.customer_email')
        ->assertJsonMissingPath('data.customer_whatsapp')
        ->assertJsonMissingPath('data.delivery_address');

    expect($response->getContent())->not->toContain('ACT-SECRET99');
    expect($response->getContent())->not->toContain('irfandyzize@gmail.com');
});

test('public order status API still exposes payment details while payment is pending', function () {
    $order = createOrderForPrivacyTest([
        'payment_status' => 'PENDING',
        'fulfillment_status' => 'WAITING',
        'fulfillment_code' => null,
        'paid_at' => null,
    ]);

    $this->getJson(route('api.v1.orders.status', ['order_code' => $order->order_code]))
        ->assertOk()
        ->assertJsonPath('data.payment_status', 'PENDING')
        ->assertJsonPath('data.payment_details.va_number', '19008123456789')
        ->assertJsonPath('data.masked_email', 'irf***@gmail.com')
        ->assertJsonMissingPath('data.fulfillment_code');
});

test('public order status Inertia page renders masked email without exposing fulfillment code', function () {
    $order = createOrderForPrivacyTest();

    $this->get(route('storefront.orders.show', ['order_code' => $order->order_code]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('storefront/order-status')
            ->where('order.order_code', $order->order_code)
            ->where('order.fulfillment_status', 'FULFILLED')
            ->where('order.masked_email', 'irf***@gmail.com')
            ->where('order.payment_details', null)
            ->missing('order.fulfillment_code')
            ->missing('order.customer_email')
        );
});

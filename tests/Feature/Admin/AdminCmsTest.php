<?php

use App\Models\Article;
use App\Models\AutomationLog;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Services\OrderPricingService;
use Inertia\Testing\AssertableInertia as Assert;

function createSampleProduct(array $overrides = []): Product
{
    static $counter = 1;
    $seq = $counter++;

    return Product::query()->create([
        'name' => "Java eSIM Jepang {$seq}",
        'slug' => "java-esim-jepang-{$seq}",
        'type' => 'esim',
        'country' => 'Jepang',
        'region_scope' => 'single',
        'quota_label' => 'Unlimited FUP 1GB/hari',
        'price_per_day_idr' => 45000,
        'deposit_idr' => 0,
        'description' => 'Paket data eSIM untuk perjalanan ke Jepang.',
        'specs' => ['network' => '5G / 4G LTE', 'max_devices' => 1],
        'is_active' => true,
        ...$overrides,
    ]);
}

test('guests are redirected to login when accessing admin routes', function (string $routeName) {
    $this->get(route($routeName))
        ->assertRedirect(route('login'));
})->with([
    'admin.dashboard',
    'admin.products.index',
    'admin.orders.index',
    'admin.automation-logs.index',
]);

test('non-admin authenticated users receive 403 on admin routes', function (string $routeName) {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route($routeName))
        ->assertForbidden();
})->with([
    'admin.dashboard',
    'admin.products.index',
    'admin.orders.index',
    'admin.automation-logs.index',
]);

test('admin dashboard renders aggregate metrics and 5 most recent orders', function () {
    $admin = User::factory()->admin()->create();
    $activeProduct = createSampleProduct(['is_active' => true]);
    createSampleProduct(['is_active' => false]);

    foreach (range(1, 6) as $index) {
        $isPaid = $index <= 3;
        $isFulfilled = $index <= 2;

        Order::query()->create([
            'order_code' => sprintf('JM-20261208-TST%03d', $index),
            'product_id' => $activeProduct->id,
            'product_type' => $activeProduct->type,
            'customer_name' => "Customer {$index}",
            'customer_email' => "customer{$index}@example.com",
            'customer_whatsapp' => '081234567890',
            'departure_date' => now()->addDays(5)->toDateString(),
            'duration_days' => 5,
            'delivery_method' => 'digital',
            'currency_code' => 'IDR',
            'exchange_rate' => 1,
            'subtotal_idr' => 225000,
            'deposit_idr' => 0,
            'total_idr' => 225000,
            'payment_status' => $isPaid ? 'PAID' : 'PENDING',
            'fulfillment_status' => $isFulfilled ? 'FULFILLED' : 'WAITING',
            'paid_at' => $isPaid ? now() : null,
        ]);
    }

    AutomationLog::query()->create([
        'order_id' => null,
        'direction' => 'outbound_n8n',
        'endpoint' => 'https://n8n.example.test/webhook/order',
        'payload' => ['order_code' => 'JM-20261208-TST001'],
        'response_status' => 500,
        'status' => 'failed',
        'error_message' => 'Timeout',
    ]);

    AutomationLog::query()->create([
        'order_id' => null,
        'direction' => 'outbound_n8n',
        'endpoint' => 'https://n8n.example.test/webhook/order',
        'payload' => ['order_code' => 'JM-20261208-TST002'],
        'response_status' => 200,
        'status' => 'success',
    ]);

    foreach (range(1, 4) as $index) {
        $isPublished = $index <= 3;

        Article::query()->create([
            'title' => "Panduan Travel {$index}",
            'slug' => "panduan-travel-{$index}",
            'category' => 'Panduan Travel',
            'excerpt' => "Ringkasan artikel panduan travel {$index}.",
            'content' => "Konten lengkap panduan travel {$index} untuk pengujian dashboard admin.",
            'layout' => Article::LAYOUT_HERO_TOP,
            'is_published' => $isPublished,
            'published_at' => $isPublished ? now()->subDays($index) : null,
        ]);
    }

    $this->actingAs($admin)
        ->get(route('admin.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/dashboard')
            ->where('metrics.total_orders', 6)
            ->where('metrics.paid_orders', 3)
            ->where('metrics.fulfilled_orders', 2)
            ->where('metrics.total_revenue_idr', 675000)
            ->where('metrics.active_products', 1)
            ->where('metrics.total_products', 2)
            ->where('metrics.failed_automations', 1)
            ->where('metrics.published_articles', 3)
            ->where('metrics.draft_articles', 1)
            ->where('metrics.total_articles', 4)
            ->has('recentOrders', 5)
            ->where('recentOrders.0.order_code', 'JM-20261208-TST006')
            ->has('recentArticles', 3)
            ->where('recentArticles.0.slug', 'panduan-travel-4')
        );
});

test('admin can create esim product with auto-generated unique slug and zero deposit', function () {
    $admin = User::factory()->admin()->create();

    $payload = [
        'name' => 'Java eSIM Korea Selatan Plus',
        'slug' => '',
        'type' => 'esim',
        'country' => 'Korea Selatan',
        'region_scope' => 'single',
        'quota_label' => 'Unlimited FUP 2GB/hari',
        'price_per_day_idr' => 55000,
        'description' => 'eSIM kecepatan tinggi untuk wisata di Korea Selatan.',
        'is_active' => true,
        'specs' => [
            'network' => '5G / 4G LTE',
            'max_devices' => 1,
            'battery_hours' => '',
            'activation' => 'QR Code via Email',
            'fup_policy' => '2GB/hari kecepatan penuh',
        ],
    ];

    $this->actingAs($admin)
        ->post(route('admin.products.store'), $payload)
        ->assertRedirect()
        ->assertSessionHas('success');

    $created = Product::query()->where('slug', 'java-esim-korea-selatan-plus')->first();
    expect($created)->not->toBeNull()
        ->and($created->deposit_idr)->toBe(0)
        ->and($created->specs)->toMatchArray([
            'network' => '5G / 4G LTE',
            'max_devices' => 1,
            'activation' => 'QR Code via Email',
        ]);

    // Submitting same name with empty slug generates unique suffixed slug
    $this->actingAs($admin)
        ->post(route('admin.products.store'), $payload)
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(Product::query()->where('slug', 'java-esim-korea-selatan-plus-2')->exists())->toBeTrue();
});

test('admin creating pocket wifi product automatically locks deposit to 500000', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->post(route('admin.products.store'), [
            'name' => 'Pocket WiFi Ultra 5G Jepang',
            'type' => 'pocket_wifi',
            'country' => 'Jepang',
            'region_scope' => 'single',
            'quota_label' => 'True Unlimited',
            'price_per_day_idr' => 89000,
            'deposit_idr' => 0,
            'description' => 'Modem Ultra 5G untuk rombongan hingga 16 perangkat.',
            'is_active' => true,
            'specs' => [
                'network' => 'Ultra 5G',
                'max_devices' => 16,
                'battery_hours' => 14,
            ],
        ])
        ->assertRedirect()
        ->assertSessionHas('success');

    $product = Product::query()->where('slug', 'pocket-wifi-ultra-5g-jepang')->firstOrFail();

    expect($product->deposit_idr)->toBe(OrderPricingService::POCKET_WIFI_DEPOSIT_IDR);
});

test('admin can update product and backend enforces deposit lock when switching type', function () {
    $admin = User::factory()->admin()->create();
    $product = createSampleProduct([
        'name' => 'Java eSIM Eropa',
        'slug' => 'java-esim-eropa',
        'type' => 'esim',
        'deposit_idr' => 0,
    ]);

    $this->actingAs($admin)
        ->put(route('admin.products.update', $product), [
            'name' => 'Pocket WiFi Eropa Regional',
            'slug' => 'java-esim-eropa',
            'type' => 'pocket_wifi',
            'country' => 'Eropa',
            'region_scope' => 'regional',
            'quota_label' => 'Unlimited FUP 3GB/hari',
            'price_per_day_idr' => 110000,
            'description' => 'Diubah menjadi paket Pocket WiFi Regional Eropa.',
            'is_active' => true,
        ])
        ->assertRedirect()
        ->assertSessionHas('success');

    $product->refresh();
    expect($product->name)->toBe('Pocket WiFi Eropa Regional')
        ->and($product->slug)->toBe('java-esim-eropa')
        ->and($product->type)->toBe('pocket_wifi')
        ->and($product->deposit_idr)->toBe(OrderPricingService::POCKET_WIFI_DEPOSIT_IDR);
});

test('admin product validation rejects invalid payload', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->post(route('admin.products.store'), [
            'name' => '',
            'type' => 'physical_sim',
            'country' => '',
            'region_scope' => 'unknown',
            'quota_label' => '',
            'price_per_day_idr' => 500,
            'description' => '',
        ])
        ->assertSessionHasErrors([
            'name',
            'type',
            'country',
            'region_scope',
            'quota_label',
            'price_per_day_idr',
            'description',
        ]);
});

test('admin can toggle product active status', function () {
    $admin = User::factory()->admin()->create();
    $product = createSampleProduct(['is_active' => true]);

    $this->actingAs($admin)
        ->patch(route('admin.products.toggle', $product))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect($product->fresh()->is_active)->toBeFalse();
});

test('admin can delete product without orders', function () {
    $admin = User::factory()->admin()->create();
    $product = createSampleProduct();

    $this->actingAs($admin)
        ->delete(route('admin.products.destroy', $product))
        ->assertRedirect()
        ->assertSessionHas('success');

    expect(Product::query()->whereKey($product->id)->exists())->toBeFalse();
});

test('admin cannot delete product that has existing orders', function () {
    $admin = User::factory()->admin()->create();
    $product = createSampleProduct();

    Order::query()->create([
        'order_code' => 'JM-20261208-KEEP01',
        'product_id' => $product->id,
        'product_type' => $product->type,
        'customer_name' => 'Budi Santoso',
        'customer_email' => 'budi@example.com',
        'customer_whatsapp' => '081234567890',
        'departure_date' => now()->addDays(3)->toDateString(),
        'duration_days' => 4,
        'delivery_method' => 'digital',
        'currency_code' => 'IDR',
        'exchange_rate' => 1,
        'subtotal_idr' => 180000,
        'deposit_idr' => 0,
        'total_idr' => 180000,
        'payment_status' => 'PAID',
        'fulfillment_status' => 'FULFILLED',
    ]);

    $this->actingAs($admin)
        ->delete(route('admin.products.destroy', $product))
        ->assertRedirect()
        ->assertSessionHas('error');

    expect(Product::query()->whereKey($product->id)->exists())->toBeTrue();
});

test('admin placeholder pages for step 4b render successfully', function () {
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->get(route('admin.orders.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/orders/index'));

    $this->actingAs($admin)
        ->get(route('admin.automation-logs.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/automation-logs/index'));
});

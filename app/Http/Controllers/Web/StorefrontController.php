<?php

namespace App\Http\Controllers\Web;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StorefrontController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('storefront/index', [
            'products' => $this->getActiveProducts(),
        ]);
    }

    public function pocketWifi(Request $request): Response
    {
        return Inertia::render('storefront/pocket-wifi', [
            'products' => $this->getActiveProducts('pocket_wifi'),
            'initialSearch' => $request->string('q')->toString(),
        ]);
    }

    public function esim(Request $request): Response
    {
        return Inertia::render('storefront/esim', [
            'products' => $this->getActiveProducts('esim'),
            'initialSearch' => $request->string('q')->toString(),
        ]);
    }

    public function javasim(Request $request): Response
    {
        return Inertia::render('storefront/javasim', [
            'products' => $this->getActiveProducts('javasim'),
            'initialSearch' => $request->string('q')->toString(),
        ]);
    }

    /**
     * Fetch active storefront products, optionally filtered by product type.
     *
     * @return Collection<int, Product>
     */
    private function getActiveProducts(?string $type = null): Collection
    {
        return Product::query()
            ->active()
            ->when($type !== null, fn ($query) => $query->where('type', $type))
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

        $orderPayload = null;

        if ($order instanceof Order) {
            $canExposeFulfillmentCode = $order->payment_status === 'PAID'
                || $order->fulfillment_status === 'FULFILLED';

            $orderPayload = [
                'order_code' => $order->order_code,
                'product_name' => $order->product?->name ?? '',
                'product_type' => $order->product_type,
                'country' => $order->product?->country ?? '',
                'departure_date' => $order->departure_date->format('Y-m-d'),
                'duration_days' => $order->duration_days,
                'delivery_method' => $order->delivery_method,
                'subtotal_idr' => $order->subtotal_idr,
                'deposit_idr' => $order->deposit_idr,
                'total_idr' => $order->total_idr,
                'payment_status' => $order->payment_status,
                'payment_method' => $order->payment_method,
                'payment_details' => $order->payment_details,
                'fulfillment_status' => $order->fulfillment_status,
                'paid_at' => $order->paid_at?->toIso8601String(),
                'fulfillment_code' => $canExposeFulfillmentCode ? $order->fulfillment_code : null,
            ];
        }

        return Inertia::render('storefront/order-status', [
            'order' => $orderPayload,
            'orderCode' => $orderCode,
            'dokuCheckoutScriptUrl' => config('services.doku.is_production')
                ? 'https://jokul.doku.com/jokul-checkout-js/v1/jokul-checkout-1.0.0.js'
                : 'https://sandbox.doku.com/jokul-checkout-js/v1/jokul-checkout-1.0.0.js',
        ]);
    }
}

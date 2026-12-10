<?php

namespace App\Http\Controllers\Web\Admin;

use App\Http\Controllers\Controller;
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
        $metrics = [
            'total_orders' => Order::query()->count(),
            'paid_orders' => Order::query()->where('payment_status', 'PAID')->count(),
            'fulfilled_orders' => Order::query()->where('fulfillment_status', 'FULFILLED')->count(),
            'total_revenue_idr' => (int) Order::query()->where('payment_status', 'PAID')->sum('total_idr'),
            'active_products' => Product::query()->active()->count(),
            'total_products' => Product::query()->count(),
            'failed_automations' => AutomationLog::query()->where('status', 'failed')->count(),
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

        return Inertia::render('admin/dashboard', [
            'metrics' => $metrics,
            'recentOrders' => $recentOrders,
        ]);
    }
}

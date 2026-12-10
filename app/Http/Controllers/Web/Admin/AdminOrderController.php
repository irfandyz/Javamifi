<?php

namespace App\Http\Controllers\Web\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\N8nAutomationService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class AdminOrderController extends Controller
{
    /**
     * Display the order management page for Admin CMS.
     */
    public function index(): Response
    {
        $orders = Order::query()
            ->with('product:id,name,country')
            ->withCount('automationLogs')
            ->latest('id')
            ->get()
            ->map(static fn (Order $order): array => [
                'id' => $order->id,
                'order_code' => $order->order_code,
                'product_id' => $order->product_id,
                'product_type' => $order->product_type,
                'product_name' => $order->product?->name ?? 'Produk JavaMifi',
                'product_country' => $order->product?->country ?? '-',
                'customer_name' => $order->customer_name,
                'customer_email' => $order->customer_email,
                'customer_whatsapp' => $order->customer_whatsapp,
                'delivery_method' => $order->delivery_method,
                'delivery_address' => $order->delivery_address,
                'departure_date' => $order->departure_date->format('Y-m-d'),
                'duration_days' => $order->duration_days,
                'currency_code' => $order->currency_code,
                'subtotal_idr' => $order->subtotal_idr,
                'deposit_idr' => $order->deposit_idr,
                'total_idr' => $order->total_idr,
                'payment_status' => $order->payment_status,
                'fulfillment_status' => $order->fulfillment_status,
                'fulfillment_code' => $order->fulfillment_code,
                'midtrans_transaction_id' => $order->midtrans_transaction_id,
                'paid_at' => $order->paid_at?->toIso8601String(),
                'created_at' => $order->created_at?->toIso8601String(),
                'automation_logs_count' => (int) $order->automation_logs_count,
            ])
            ->values()
            ->all();

        return Inertia::render('admin/orders/index', [
            'orders' => $orders,
        ]);
    }

    /**
     * Re-dispatch a PAID order to the configured n8n fulfillment webhook.
     */
    public function retryN8n(Order $order, N8nAutomationService $n8nAutomationService): RedirectResponse
    {
        if ($order->payment_status !== 'PAID') {
            return back()->with('error', 'Hanya pesanan berstatus PAID yang dapat diproses ulang.');
        }

        $log = $n8nAutomationService->dispatchOrderPaid($order);

        if ($log->status === 'success') {
            return back()->with('success', "Proses fulfillment untuk pesanan {$order->order_code} berhasil dikirim ulang.");
        }

        $errorMessage = $log->error_message ?: 'Terjadi kesalahan saat memproses ulang fulfillment.';

        return back()->with('error', "Gagal memproses ulang fulfillment: {$errorMessage}");
    }
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\JsonResponse;

class OrderStatusController extends Controller
{
    /**
     * Return privacy-safe order status details for public tracking and polling.
     */
    public function show(string $orderCode): JsonResponse
    {
        $order = Order::query()
            ->with('product')
            ->where('order_code', $orderCode)
            ->first();

        if (! $order instanceof Order) {
            return response()->json([
                'status' => 'error',
                'data' => null,
                'message' => 'Order not found.',
            ], 404);
        }

        $canExposeFulfillmentCode = in_array($order->payment_status, ['PAID'], true)
            || $order->fulfillment_status === 'FULFILLED';

        return response()->json([
            'status' => 'success',
            'data' => [
                'order_code' => $order->order_code,
                'product_name' => $order->product?->name,
                'product_type' => $order->product_type,
                'country' => $order->product?->country,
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
            ],
            'message' => 'Order status retrieved successfully.',
        ]);
    }
}

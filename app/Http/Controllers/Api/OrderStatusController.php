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

        return response()->json([
            'status' => 'success',
            'data' => $order->toPublicStatusArray(),
            'message' => 'Order status retrieved successfully.',
        ]);
    }
}

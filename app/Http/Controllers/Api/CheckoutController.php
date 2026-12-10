<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StoreCheckoutRequest;
use App\Models\Order;
use App\Models\Product;
use App\Services\N8nAutomationService;
use App\Services\OrderPricingService;
use App\Services\PaymentGatewayService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use Throwable;

class CheckoutController extends Controller
{
    public function __construct(
        private readonly OrderPricingService $orderPricingService,
        private readonly PaymentGatewayService $paymentGatewayService,
        private readonly N8nAutomationService $n8nAutomationService,
    ) {}

    /**
     * Create a guest order and initialize a DOKU Checkout payment session.
     */
    public function store(StoreCheckoutRequest $request): JsonResponse
    {
        /** @var array{
         *     product_id: int|string,
         *     customer_name: string,
         *     customer_email: string,
         *     customer_whatsapp: string,
         *     departure_date: string,
         *     duration_days: int|string,
         *     delivery_method: string,
         *     delivery_address?: string|null,
         *     payment_method: string
         * } $validated
         */
        $validated = $request->validated();

        $product = Product::query()->findOrFail((int) $validated['product_id']);
        $durationDays = $this->orderPricingService->isPackagePricing($product)
            ? max(1, (int) ($product->specs['validity_days'] ?? $validated['duration_days']))
            : (int) $validated['duration_days'];
        $pricing = $this->orderPricingService->calculate($product, $durationDays);

        $order = Order::query()->create([
            'order_code' => $this->orderPricingService->generateOrderCode(),
            'product_id' => $product->id,
            'product_type' => $product->type,
            'customer_name' => $validated['customer_name'],
            'customer_email' => $validated['customer_email'],
            'customer_whatsapp' => $validated['customer_whatsapp'],
            'departure_date' => $validated['departure_date'],
            'duration_days' => $durationDays,
            'delivery_method' => $validated['delivery_method'],
            'delivery_address' => $validated['delivery_address'] ?? null,
            'currency_code' => 'IDR',
            'exchange_rate' => 1,
            'subtotal_idr' => $pricing['subtotal_idr'],
            'deposit_idr' => $pricing['deposit_idr'],
            'total_idr' => $pricing['total_idr'],
            'payment_status' => 'PENDING',
            'fulfillment_status' => 'WAITING',
        ]);

        $paymentMethod = strtoupper(trim((string) $validated['payment_method']));

        try {
            $payment = $this->paymentGatewayService->createPayment($order, $paymentMethod);
        } catch (Throwable $exception) {
            $order->update(['payment_status' => 'FAILED']);

            Log::error('Failed to initialize DOKU payment during checkout.', [
                'order_code' => $order->order_code,
                'payment_method' => $paymentMethod,
                'error' => $exception->getMessage(),
            ]);

            return response()->json([
                'status' => 'error',
                'data' => null,
                'message' => 'Failed to initialize DOKU payment session. Please try again.',
            ], 502);
        }

        $paymentDetails = [
            'mode' => $payment['mode'],
            'va_number' => $payment['va_number'],
            'expired_at' => $payment['expired_at'],
            'how_to_pay_page' => $payment['how_to_pay_page'],
            'payment_url' => $payment['payment_url'],
        ];

        $order->update([
            'payment_method' => $paymentMethod,
            'payment_details' => $paymentDetails,
            'snap_token' => $payment['payment_url'] ?? $payment['va_number'],
        ]);

        try {
            $this->n8nAutomationService->dispatchOrderCreated($order);
        } catch (Throwable $exception) {
            Log::warning('Unexpected error while dispatching OrderCreated webhook to n8n.', [
                'order_code' => $order->order_code,
                'error' => $exception->getMessage(),
            ]);
        }

        return response()->json([
            'status' => 'success',
            'data' => [
                'order_code' => $order->order_code,
                'payment_method' => $order->payment_method,
                'payment_details' => $paymentDetails,
                'subtotal_idr' => $order->subtotal_idr,
                'deposit_idr' => $order->deposit_idr,
                'total_idr' => $order->total_idr,
            ],
            'message' => 'Order created successfully.',
        ], 201);
    }
}

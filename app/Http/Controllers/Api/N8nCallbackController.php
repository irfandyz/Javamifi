<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\N8nCallbackRequest;
use App\Models\Order;
use App\Services\N8nAutomationService;
use Illuminate\Http\JsonResponse;

class N8nCallbackController extends Controller
{
    public function __construct(
        private readonly N8nAutomationService $n8nAutomationService,
    ) {}

    /**
     * Handle authenticated fulfillment status callbacks from n8n.
     */
    public function handle(N8nCallbackRequest $request): JsonResponse
    {
        /** @var array<string, mixed> $payload */
        $payload = $request->all();

        $order = Order::query()
            ->where('order_code', $request->string('order_code')->toString())
            ->firstOrFail();

        if ($order->payment_status !== 'PAID') {
            $this->n8nAutomationService->logInbound(
                direction: 'inbound_callback',
                endpoint: $request->path(),
                payload: $payload,
                status: 'failed',
                order: $order,
                responseStatus: 422,
                errorMessage: 'Cannot update fulfillment status for an unpaid order.',
            );

            return response()->json([
                'status' => 'error',
                'data' => null,
                'message' => 'Order has not been paid yet.',
            ], 422);
        }

        $fulfillmentStatus = $request->string('status')->toString();
        $fulfillmentCode = $request->filled('fulfillment_code')
            ? $request->string('fulfillment_code')->toString()
            : $order->fulfillment_code;

        $order->update([
            'fulfillment_status' => $fulfillmentStatus,
            'fulfillment_code' => $fulfillmentCode,
        ]);

        $this->n8nAutomationService->logInbound(
            direction: 'inbound_callback',
            endpoint: $request->path(),
            payload: $payload,
            status: 'success',
            order: $order,
            responseStatus: 200,
        );

        return response()->json([
            'status' => 'success',
            'data' => [
                'order_code' => $order->order_code,
                'payment_status' => $order->payment_status,
                'fulfillment_status' => $order->fulfillment_status,
                'fulfillment_code' => $order->fulfillment_code,
            ],
            'message' => 'Order fulfillment updated successfully.',
        ]);
    }
}

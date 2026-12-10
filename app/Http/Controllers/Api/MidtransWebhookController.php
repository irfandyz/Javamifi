<?php

namespace App\Http\Controllers\Api;

use App\Events\OrderPaid;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\MidtransWebhookRequest;
use App\Models\Order;
use App\Services\N8nAutomationService;
use App\Services\PaymentGatewayService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class MidtransWebhookController extends Controller
{
    public function __construct(
        private readonly PaymentGatewayService $paymentGatewayService,
        private readonly N8nAutomationService $n8nAutomationService,
    ) {}

    /**
     * Handle server-to-server Midtrans payment webhook notifications with idempotency.
     */
    public function handle(MidtransWebhookRequest $request): JsonResponse
    {
        /** @var array<string, mixed> $payload */
        $payload = $request->all();

        $orderId = $request->string('order_id')->toString();
        $statusCode = $request->string('status_code')->toString();
        $grossAmount = (string) $request->input('gross_amount');
        $signatureKey = $request->string('signature_key')->toString();
        $transactionStatus = $request->string('transaction_status')->toString();
        $transactionId = $request->filled('transaction_id') ? $request->string('transaction_id')->toString() : null;
        $fraudStatus = $request->filled('fraud_status') ? $request->string('fraud_status')->toString() : null;

        if (! $this->paymentGatewayService->verifySignature($orderId, $statusCode, $grossAmount, $signatureKey)) {
            $this->n8nAutomationService->logInbound(
                direction: 'inbound_midtrans',
                endpoint: $request->path(),
                payload: $payload,
                status: 'failed',
                order: null,
                responseStatus: 403,
                errorMessage: 'Invalid Midtrans signature_key.',
            );

            return response()->json([
                'status' => 'error',
                'data' => null,
                'message' => 'Invalid signature.',
            ], 403);
        }

        /** @var array{http_status: int, message: string, order: Order|null, dispatch_paid: bool} $result */
        $result = DB::transaction(function () use (
            $orderId,
            $transactionStatus,
            $fraudStatus,
            $transactionId,
            $payload,
            $request,
        ): array {
            $order = Order::query()
                ->where('order_code', $orderId)
                ->lockForUpdate()
                ->first();

            if (! $order instanceof Order) {
                $this->n8nAutomationService->logInbound(
                    direction: 'inbound_midtrans',
                    endpoint: $request->path(),
                    payload: $payload,
                    status: 'failed',
                    order: null,
                    responseStatus: 404,
                    errorMessage: "Order {$orderId} not found.",
                );

                return [
                    'http_status' => 404,
                    'message' => 'Order not found.',
                    'order' => null,
                    'dispatch_paid' => false,
                ];
            }

            if ($order->payment_status === 'PAID') {
                $this->n8nAutomationService->logInbound(
                    direction: 'inbound_midtrans',
                    endpoint: $request->path(),
                    payload: $payload,
                    status: 'success',
                    order: $order,
                    responseStatus: 200,
                    errorMessage: 'Duplicate notification ignored; order already PAID.',
                );

                return [
                    'http_status' => 200,
                    'message' => 'Duplicate notification ignored.',
                    'order' => $order,
                    'dispatch_paid' => false,
                ];
            }

            $resolvedStatus = $this->paymentGatewayService->resolvePaymentStatus($transactionStatus, $fraudStatus);

            if ($resolvedStatus === 'PAID') {
                $order->update([
                    'payment_status' => 'PAID',
                    'paid_at' => now(),
                    'midtrans_transaction_id' => $transactionId,
                    'fulfillment_status' => 'PROCESSING',
                ]);

                $this->n8nAutomationService->logInbound(
                    direction: 'inbound_midtrans',
                    endpoint: $request->path(),
                    payload: $payload,
                    status: 'success',
                    order: $order,
                    responseStatus: 200,
                );

                return [
                    'http_status' => 200,
                    'message' => 'Payment verified and order marked as PAID.',
                    'order' => $order,
                    'dispatch_paid' => true,
                ];
            }

            if (in_array($resolvedStatus, ['EXPIRED', 'FAILED'], true)) {
                $order->update([
                    'payment_status' => $resolvedStatus,
                    'midtrans_transaction_id' => $transactionId ?? $order->midtrans_transaction_id,
                ]);
            } elseif ($transactionId !== null && $order->midtrans_transaction_id === null) {
                $order->update([
                    'midtrans_transaction_id' => $transactionId,
                ]);
            }

            $this->n8nAutomationService->logInbound(
                direction: 'inbound_midtrans',
                endpoint: $request->path(),
                payload: $payload,
                status: 'success',
                order: $order,
                responseStatus: 200,
            );

            return [
                'http_status' => 200,
                'message' => 'Notification processed.',
                'order' => $order,
                'dispatch_paid' => false,
            ];
        });

        if ($result['dispatch_paid'] && $result['order'] instanceof Order) {
            OrderPaid::dispatch($result['order']->fresh() ?? $result['order']);
        }

        if ($result['http_status'] === 404) {
            return response()->json([
                'status' => 'error',
                'data' => null,
                'message' => $result['message'],
            ], 404);
        }

        return response()->json([
            'status' => 'success',
            'data' => [
                'order_code' => $result['order']?->order_code,
                'payment_status' => $result['order']?->payment_status,
                'fulfillment_status' => $result['order']?->fulfillment_status,
            ],
            'message' => $result['message'],
        ]);
    }
}

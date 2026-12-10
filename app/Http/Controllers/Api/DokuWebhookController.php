<?php

namespace App\Http\Controllers\Api;

use App\Events\OrderPaid;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\DokuWebhookRequest;
use App\Models\Order;
use App\Services\N8nAutomationService;
use App\Services\PaymentGatewayService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class DokuWebhookController extends Controller
{
    public function __construct(
        private readonly PaymentGatewayService $paymentGatewayService,
        private readonly N8nAutomationService $n8nAutomationService,
    ) {}

    /**
     * Handle server-to-server DOKU Checkout webhook notifications with HMAC-SHA256 verification and idempotency.
     */
    public function handle(DokuWebhookRequest $request): JsonResponse
    {
        /** @var array<string, mixed> $payload */
        $payload = $request->all();

        $clientId = (string) $request->header('Client-Id', '');
        $requestId = (string) $request->header('Request-Id', '');
        $requestTimestamp = (string) $request->header('Request-Timestamp', '');
        $signature = (string) $request->header('Signature', '');
        $rawBody = $request->getContent();
        $requestTarget = '/'.ltrim($request->path(), '/');

        if (! $this->paymentGatewayService->verifyDokuSignature(
            $clientId,
            $requestId,
            $requestTimestamp,
            $requestTarget,
            $rawBody,
            $signature,
        )) {
            $this->n8nAutomationService->logInbound(
                direction: 'inbound_doku',
                endpoint: $request->path(),
                payload: $payload,
                status: 'failed',
                order: null,
                responseStatus: 403,
                errorMessage: 'Invalid DOKU HMAC-SHA256 signature.',
            );

            return response()->json([
                'status' => 'error',
                'data' => null,
                'message' => 'Invalid signature.',
            ], 403);
        }

        $orderCode = (string) data_get($payload, 'order.invoice_number', '');
        $txStatus = (string) data_get($payload, 'transaction.status', '');
        $rawTxId = data_get($payload, 'transaction.original_request_id') ?? $request->header('Request-Id');
        $txId = is_string($rawTxId) && trim($rawTxId) !== '' ? $rawTxId : null;

        /** @var array{http_status: int, message: string, order: Order|null, dispatch_paid: bool} $result */
        $result = DB::transaction(function () use (
            $orderCode,
            $txStatus,
            $txId,
            $payload,
            $request,
        ): array {
            $order = Order::query()
                ->where('order_code', $orderCode)
                ->lockForUpdate()
                ->first();

            if (! $order instanceof Order) {
                $this->n8nAutomationService->logInbound(
                    direction: 'inbound_doku',
                    endpoint: $request->path(),
                    payload: $payload,
                    status: 'failed',
                    order: null,
                    responseStatus: 404,
                    errorMessage: "Order {$orderCode} not found.",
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
                    direction: 'inbound_doku',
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

            $resolvedStatus = $this->paymentGatewayService->resolveDokuPaymentStatus($txStatus);

            if ($resolvedStatus === 'PAID') {
                $order->update([
                    'payment_status' => 'PAID',
                    'paid_at' => now(),
                    'midtrans_transaction_id' => $txId,
                    'fulfillment_status' => 'PROCESSING',
                ]);

                $this->n8nAutomationService->logInbound(
                    direction: 'inbound_doku',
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
                    'midtrans_transaction_id' => $txId ?? $order->midtrans_transaction_id,
                ]);
            } elseif ($txId !== null && $order->midtrans_transaction_id === null) {
                $order->update([
                    'midtrans_transaction_id' => $txId,
                ]);
            }

            $this->n8nAutomationService->logInbound(
                direction: 'inbound_doku',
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

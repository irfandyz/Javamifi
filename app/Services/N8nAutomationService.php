<?php

namespace App\Services;

use App\Models\AutomationLog;
use App\Models\Order;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class N8nAutomationService
{
    /**
     * Dispatch a paid order payload to the configured n8n webhook and record an audit log.
     */
    public function dispatchOrderPaid(Order $order): AutomationLog
    {
        $order->loadMissing('product');

        $payload = [
            'event' => 'order_paid',
            'order_code' => $order->order_code,
            'product_type' => $order->product_type,
            'product_name' => $order->product?->name ?? '',
            'country' => $order->product?->country ?? '',
            'departure_date' => $order->departure_date->format('Y-m-d'),
            'duration_days' => $order->duration_days,
            'customer_name' => $order->customer_name,
            'customer_email' => $order->customer_email,
            'customer_whatsapp' => $order->customer_whatsapp,
            'delivery_method' => $order->delivery_method,
            'delivery_address' => $order->delivery_address,
            'total_idr' => $order->total_idr,
            'tracking_url' => url("/orders/{$order->order_code}"),
        ];

        return $this->dispatchOutbound(
            order: $order,
            payload: $payload,
            timeoutSeconds: 8,
            failureContext: 'Failed to dispatch OrderPaid webhook to n8n.',
        );
    }

    /**
     * Dispatch a newly created pending order payload to n8n for payment confirmation email.
     */
    public function dispatchOrderCreated(Order $order): AutomationLog
    {
        $order->loadMissing('product');

        $paymentDetails = is_array($order->payment_details) ? $order->payment_details : [];

        $payload = [
            'event' => 'order_created',
            'order_code' => $order->order_code,
            'product_type' => $order->product_type,
            'product_name' => $order->product?->name ?? '',
            'country' => $order->product?->country ?? '',
            'departure_date' => $order->departure_date->format('Y-m-d'),
            'duration_days' => $order->duration_days,
            'customer_name' => $order->customer_name,
            'customer_email' => $order->customer_email,
            'customer_whatsapp' => $order->customer_whatsapp,
            'delivery_method' => $order->delivery_method,
            'delivery_address' => $order->delivery_address,
            'subtotal_idr' => $order->subtotal_idr,
            'deposit_idr' => $order->deposit_idr,
            'total_idr' => $order->total_idr,
            'payment_method' => $order->payment_method,
            'va_number' => $paymentDetails['va_number'] ?? null,
            'payment_url' => $paymentDetails['payment_url'] ?? null,
            'expired_at' => $paymentDetails['expired_at'] ?? null,
            'tracking_url' => url("/orders/{$order->order_code}"),
        ];

        return $this->dispatchOutbound(
            order: $order,
            payload: $payload,
            timeoutSeconds: 5,
            failureContext: 'Failed to dispatch OrderCreated webhook to n8n.',
        );
    }

    /**
     * Send an outbound payload to the configured n8n webhook and record an audit log.
     *
     * @param  array<string, mixed>  $payload
     */
    private function dispatchOutbound(
        Order $order,
        array $payload,
        int $timeoutSeconds,
        string $failureContext,
    ): AutomationLog {
        $webhookUrl = config('services.n8n.webhook_url');

        if (! is_string($webhookUrl) || trim($webhookUrl) === '') {
            return AutomationLog::query()->create([
                'order_id' => $order->id,
                'direction' => 'outbound_n8n',
                'endpoint' => 'unconfigured',
                'payload' => $payload,
                'response_status' => null,
                'response_body' => null,
                'status' => 'failed',
                'error_message' => 'n8n webhook URL is not configured.',
            ]);
        }

        try {
            $response = Http::timeout($timeoutSeconds)
                ->acceptJson()
                ->post($webhookUrl, $payload);

            $isSuccess = $response->successful();

            return AutomationLog::query()->create([
                'order_id' => $order->id,
                'direction' => 'outbound_n8n',
                'endpoint' => $webhookUrl,
                'payload' => $payload,
                'response_status' => $response->status(),
                'response_body' => $response->body(),
                'status' => $isSuccess ? 'success' : 'failed',
                'error_message' => $isSuccess ? null : "n8n webhook responded with HTTP {$response->status()}.",
            ]);
        } catch (Throwable $exception) {
            Log::warning($failureContext, [
                'order_code' => $order->order_code,
                'endpoint' => $webhookUrl,
                'error' => $exception->getMessage(),
            ]);

            return AutomationLog::query()->create([
                'order_id' => $order->id,
                'direction' => 'outbound_n8n',
                'endpoint' => $webhookUrl,
                'payload' => $payload,
                'response_status' => null,
                'response_body' => null,
                'status' => 'failed',
                'error_message' => $exception->getMessage(),
            ]);
        }
    }

    /**
     * Record an inbound webhook or callback event in automation_logs.
     *
     * @param  array<string, mixed>  $payload
     */
    public function logInbound(
        string $direction,
        string $endpoint,
        array $payload,
        string $status,
        ?Order $order = null,
        ?int $responseStatus = null,
        ?string $errorMessage = null,
    ): AutomationLog {
        return AutomationLog::query()->create([
            'order_id' => $order?->id,
            'direction' => $direction,
            'endpoint' => $endpoint,
            'payload' => $payload,
            'response_status' => $responseStatus,
            'response_body' => null,
            'status' => $status,
            'error_message' => $errorMessage,
        ]);
    }
}

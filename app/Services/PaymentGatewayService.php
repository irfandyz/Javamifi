<?php

namespace App\Services;

use App\Models\Order;
use App\Models\Product;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use RuntimeException;
use Throwable;

class PaymentGatewayService
{
    private const DOKU_CHECKOUT_TARGET = '/checkout/v1/payment';

    /**
     * @var array<string, string>
     */
    private const DOKU_DIRECT_VA_TARGETS = [
        'VIRTUAL_ACCOUNT_BCA' => '/bca-virtual-account/v2/payment-code',
        'VIRTUAL_ACCOUNT_BANK_MANDIRI' => '/mandiri-virtual-account/v2/payment-code',
        'VIRTUAL_ACCOUNT_BRI' => '/bri-virtual-account/v2/payment-code',
        'VIRTUAL_ACCOUNT_BNI' => '/bni-virtual-account/v2/payment-code',
        'VIRTUAL_ACCOUNT_BANK_PERMATA' => '/permata-virtual-account/v2/payment-code',
    ];

    /**
     * Orchestrate DOKU payment creation using a hybrid strategy:
     * Direct Virtual Account v2 for supported VA channels (with automatic fallback
     * to DOKU Checkout v1) and Checkout v1 popup for all other channels.
     *
     * @return array{
     *     mode: 'direct_va'|'checkout_popup',
     *     va_number: string|null,
     *     expired_at: string|null,
     *     how_to_pay_page: string|null,
     *     payment_url: string|null,
     *     request_id: string
     * }
     */
    public function createPayment(Order $order, ?string $paymentMethod = null): array
    {
        $normalizedPaymentMethod = is_string($paymentMethod) ? strtoupper(trim($paymentMethod)) : '';

        if (array_key_exists($normalizedPaymentMethod, self::DOKU_DIRECT_VA_TARGETS)) {
            try {
                return $this->createDirectVirtualAccount($order, $normalizedPaymentMethod);
            } catch (Throwable $exception) {
                Log::warning('DOKU Direct VA v2 request failed; falling back to DOKU Checkout v1.', [
                    'order_code' => $order->order_code,
                    'payment_method' => $normalizedPaymentMethod,
                    'error' => $exception->getMessage(),
                ]);
            }
        }

        $session = $this->createCheckoutSession($order, $paymentMethod);

        return [
            'mode' => 'checkout_popup',
            'va_number' => null,
            'expired_at' => null,
            'how_to_pay_page' => null,
            'payment_url' => $session['payment_url'],
            'request_id' => $session['request_id'],
        ];
    }

    /**
     * Create a DOKU Direct Virtual Account v2 payment code using HMAC-SHA256 authentication.
     *
     * @return array{
     *     mode: 'direct_va',
     *     va_number: string,
     *     expired_at: string|null,
     *     how_to_pay_page: string|null,
     *     payment_url: null,
     *     request_id: string
     * }
     */
    public function createDirectVirtualAccount(Order $order, string $paymentMethod): array
    {
        $normalizedPaymentMethod = strtoupper(trim($paymentMethod));
        $target = self::DOKU_DIRECT_VA_TARGETS[$normalizedPaymentMethod] ?? null;

        if ($target === null) {
            throw new RuntimeException(sprintf('Unsupported DOKU Direct VA payment method: %s', $paymentMethod));
        }

        ['client_id' => $clientId, 'secret_key' => $secretKey, 'api_url' => $apiUrl] = $this->resolveDokuConfig();

        $order->loadMissing('product');

        $payload = [
            'order' => [
                'invoice_number' => $order->order_code,
                'amount' => (int) $order->total_idr,
            ],
            'virtual_account_info' => [
                'billing_type' => 'FIX_BILL',
                'expired_time' => 60,
                'reusable_status' => false,
                'info1' => $this->sanitizeDokuText('JavaMifi Connect', 30, 'JavaMifi Connect'),
                'info2' => $this->sanitizeDokuText((string) ($order->product?->name ?? 'Paket Internet'), 30, 'Paket Internet'),
            ],
            'customer' => [
                'name' => $this->sanitizeDokuText((string) $order->customer_name, 50),
                'email' => $order->customer_email,
            ],
        ];

        $rawBody = json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
        $requestId = (string) Str::uuid();
        $timestamp = now()->utc()->format('Y-m-d\TH:i:s\Z');
        $digest = base64_encode(hash('sha256', $rawBody, true));
        $component = "Client-Id:{$clientId}\nRequest-Id:{$requestId}\nRequest-Timestamp:{$timestamp}\nRequest-Target:{$target}\nDigest:{$digest}";
        $signature = 'HMACSHA256='.base64_encode(hash_hmac('sha256', $component, $secretKey, true));

        $response = Http::timeout(15)
            ->withHeaders([
                'Client-Id' => $clientId,
                'Request-Id' => $requestId,
                'Request-Timestamp' => $timestamp,
                'Signature' => $signature,
                'Accept' => 'application/json',
            ])
            ->withBody($rawBody, 'application/json')
            ->post(rtrim($apiUrl, '/').$target);

        if (! $response->successful()) {
            throw new RuntimeException(
                sprintf('DOKU Direct VA v2 API request failed with HTTP %d: %s', $response->status(), $response->body())
            );
        }

        $vaNumber = $response->json('virtual_account_info.virtual_account_number');

        if (! is_string($vaNumber) || trim($vaNumber) === '') {
            throw new RuntimeException(
                sprintf('DOKU Direct VA v2 response did not include a valid virtual_account_number (HTTP %d): %s', $response->status(), $response->body())
            );
        }

        $expiredDate = $response->json('virtual_account_info.expired_date');
        $howToPayPage = $response->json('virtual_account_info.how_to_pay_page');

        return [
            'mode' => 'direct_va',
            'va_number' => trim($vaNumber),
            'expired_at' => is_string($expiredDate) && trim($expiredDate) !== '' ? trim($expiredDate) : null,
            'how_to_pay_page' => is_string($howToPayPage) && trim($howToPayPage) !== '' ? trim($howToPayPage) : null,
            'payment_url' => null,
            'request_id' => $requestId,
        ];
    }

    /**
     * Sanitize text sent to DOKU APIs according to DOKU's character whitelist.
     */
    private function sanitizeDokuText(string $value, int $maxLength = 50, string $fallback = 'JavaMifi Order'): string
    {
        $sanitized = str_replace('&', ' dan ', $value);
        $sanitized = preg_replace("/[^a-zA-Z0-9.\-\/+,=_:'@%() ]+/", ' ', $sanitized) ?? '';
        $sanitized = trim((string) preg_replace('/\s+/', ' ', $sanitized));

        if ($sanitized === '') {
            return $fallback;
        }

        $limited = trim(Str::limit($sanitized, $maxLength, ''));

        return $limited !== '' ? $limited : $fallback;
    }

    /**
     * Resolve and validate DOKU API credentials from configuration.
     *
     * @return array{client_id: string, secret_key: string, api_url: string}
     */
    private function resolveDokuConfig(): array
    {
        $clientId = config('services.doku.client_id');
        $secretKey = config('services.doku.secret_key');
        $apiUrl = config('services.doku.api_url');

        if (! is_string($clientId) || trim($clientId) === '') {
            throw new RuntimeException('DOKU Client ID is not configured.');
        }

        if (! is_string($secretKey) || trim($secretKey) === '') {
            throw new RuntimeException('DOKU Secret Key is not configured.');
        }

        if (! is_string($apiUrl) || trim($apiUrl) === '') {
            throw new RuntimeException('DOKU API URL is not configured.');
        }

        return [
            'client_id' => $clientId,
            'secret_key' => $secretKey,
            'api_url' => $apiUrl,
        ];
    }

    /**
     * Create a DOKU Checkout v1 payment session using HMAC-SHA256 authentication.
     *
     * @return array{payment_url: string, request_id: string}
     */
    public function createCheckoutSession(Order $order, ?string $paymentMethod = null): array
    {
        ['client_id' => $clientId, 'secret_key' => $secretKey, 'api_url' => $apiUrl] = $this->resolveDokuConfig();

        $order->loadMissing('product');
        $product = $order->product;

        if (! $product instanceof Product) {
            throw new RuntimeException('Order product relationship could not be resolved.');
        }

        $isPackageItem = $this->isPackageItem($product, $order);

        $lineItems = $this->buildLineItems($product, $order, $isPackageItem);

        $payment = [
            'payment_due_date' => 60,
        ];

        $normalizedPaymentMethod = is_string($paymentMethod) ? strtoupper(trim($paymentMethod)) : '';

        if ($normalizedPaymentMethod !== '') {
            $payment['payment_method_types'] = [$normalizedPaymentMethod];
        }

        $payload = [
            'order' => [
                'amount' => (int) $order->total_idr,
                'invoice_number' => $order->order_code,
                'currency' => 'IDR',
                'callback_url' => url("/orders/{$order->order_code}"),
                'line_items' => $lineItems,
            ],
            'payment' => $payment,
            'customer' => [
                'id' => 'CUST-'.$order->id,
                'name' => $this->sanitizeDokuText((string) $order->customer_name, 50),
                'email' => $order->customer_email,
                'phone' => $order->customer_whatsapp,
            ],
        ];

        $rawBody = json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
        $requestId = (string) Str::uuid();
        $timestamp = now()->utc()->format('Y-m-d\TH:i:s\Z');
        $digest = base64_encode(hash('sha256', $rawBody, true));
        $component = "Client-Id:{$clientId}\nRequest-Id:{$requestId}\nRequest-Timestamp:{$timestamp}\nRequest-Target:".self::DOKU_CHECKOUT_TARGET."\nDigest:{$digest}";
        $signature = 'HMACSHA256='.base64_encode(hash_hmac('sha256', $component, $secretKey, true));

        $response = Http::timeout(15)
            ->withHeaders([
                'Client-Id' => $clientId,
                'Request-Id' => $requestId,
                'Request-Timestamp' => $timestamp,
                'Signature' => $signature,
                'Accept' => 'application/json',
            ])
            ->withBody($rawBody, 'application/json')
            ->post(rtrim($apiUrl, '/').self::DOKU_CHECKOUT_TARGET);

        if (! $response->successful()) {
            if (
                $normalizedPaymentMethod !== ''
                && $response->status() === 400
                && str_contains(strtoupper($response->body()), 'PAYMENT CHANNEL IS INACTIVE')
            ) {
                $environmentLabel = config('services.doku.is_production') ? 'DOKU' : 'DOKU Sandbox';

                Log::warning('DOKU Checkout payment channel is inactive; aborting without channel fallback.', [
                    'order_code' => $order->order_code,
                    'payment_method' => $normalizedPaymentMethod,
                    'response' => $response->body(),
                ]);

                throw new RuntimeException(
                    "Channel pembayaran {$normalizedPaymentMethod} belum aktif pada akun {$environmentLabel} Anda."
                );
            }

            throw new RuntimeException(
                sprintf('DOKU Checkout API request failed with HTTP %d: %s', $response->status(), $response->body())
            );
        }

        $paymentUrl = $response->json('response.payment.url');

        if (! is_string($paymentUrl) || trim($paymentUrl) === '') {
            throw new RuntimeException(
                sprintf('DOKU Checkout API response did not include a valid payment URL (HTTP %d): %s', $response->status(), $response->body())
            );
        }

        return [
            'payment_url' => $paymentUrl,
            'request_id' => $requestId,
        ];
    }

    /**
     * Verify a DOKU Checkout v1 webhook HMAC-SHA256 Signature header.
     */
    public function verifyDokuSignature(
        string $clientId,
        string $requestId,
        string $requestTimestamp,
        string $requestTarget,
        string $rawBody,
        string $providedSignature,
    ): bool {
        $expectedClientId = config('services.doku.client_id');
        $secretKey = config('services.doku.secret_key');

        if (
            ! is_string($expectedClientId)
            || trim($expectedClientId) === ''
            || ! is_string($secretKey)
            || trim($secretKey) === ''
        ) {
            return false;
        }

        if ($clientId === '' || $requestId === '' || $requestTimestamp === '' || $providedSignature === '') {
            return false;
        }

        if (! hash_equals($expectedClientId, $clientId)) {
            return false;
        }

        $digest = base64_encode(hash('sha256', $rawBody, true));
        $component = "Client-Id:{$clientId}\nRequest-Id:{$requestId}\nRequest-Timestamp:{$requestTimestamp}\nRequest-Target:{$requestTarget}\nDigest:{$digest}";
        $expectedSignature = 'HMACSHA256='.base64_encode(hash_hmac('sha256', $component, $secretKey, true));

        return hash_equals($expectedSignature, $providedSignature);
    }

    /**
     * Map DOKU transaction.status into internal payment_status.
     */
    public function resolveDokuPaymentStatus(string $transactionStatus): string
    {
        return match (strtoupper(trim($transactionStatus))) {
            'SUCCESS' => 'PAID',
            'PENDING' => 'PENDING',
            'EXPIRED' => 'EXPIRED',
            'FAILED', 'CANCELLED', 'REFUNDED' => 'FAILED',
            default => 'PENDING',
        };
    }

    /**
     * Create a Midtrans Snap transaction for the given order.
     *
     * @return array{snap_token: string, redirect_url: string|null}
     */
    public function createSnapTransaction(Order $order): array
    {
        $serverKey = config('services.midtrans.server_key');
        $snapUrl = config('services.midtrans.snap_url');

        if (! is_string($serverKey) || trim($serverKey) === '') {
            throw new RuntimeException('Midtrans server key is not configured.');
        }

        if (! is_string($snapUrl) || trim($snapUrl) === '') {
            throw new RuntimeException('Midtrans Snap URL is not configured.');
        }

        $order->loadMissing('product');
        $product = $order->product;

        if (! $product instanceof Product) {
            throw new RuntimeException('Order product relationship could not be resolved.');
        }

        $isPackageItem = $this->isPackageItem($product, $order);

        $itemDetails = [
            [
                'id' => 'PRODUCT-'.$product->id,
                'price' => $isPackageItem ? (int) $order->subtotal_idr : $product->price_per_day_idr,
                'quantity' => $isPackageItem ? 1 : $order->duration_days,
                'name' => Str::limit($product->name, 50, ''),
            ],
        ];

        if ($order->deposit_idr > 0) {
            $itemDetails[] = [
                'id' => 'DEPOSIT-POCKET-WIFI',
                'price' => $order->deposit_idr,
                'quantity' => 1,
                'name' => 'Deposit Refundable Pocket WiFi',
            ];
        }

        $payload = [
            'transaction_details' => [
                'order_id' => $order->order_code,
                'gross_amount' => $order->total_idr,
            ],
            'customer_details' => [
                'first_name' => $order->customer_name,
                'email' => $order->customer_email,
                'phone' => $order->customer_whatsapp,
            ],
            'item_details' => $itemDetails,
        ];

        $response = Http::withBasicAuth($serverKey, '')
            ->acceptJson()
            ->timeout(10)
            ->post($snapUrl, $payload);

        if (! $response->successful()) {
            throw new RuntimeException(
                sprintf('Midtrans Snap API request failed with HTTP %d: %s', $response->status(), $response->body())
            );
        }

        $snapToken = $response->json('token');
        $redirectUrl = $response->json('redirect_url');

        if (! is_string($snapToken) || trim($snapToken) === '') {
            throw new RuntimeException('Midtrans Snap API response did not include a valid snap token.');
        }

        return [
            'snap_token' => $snapToken,
            'redirect_url' => is_string($redirectUrl) && trim($redirectUrl) !== '' ? $redirectUrl : null,
        ];
    }

    /**
     * Determine whether an order item represents a flat one-time package purchase.
     */
    private function isPackageItem(Product $product, Order $order): bool
    {
        return in_array($product->type, ['esim', 'javasim'], true)
            && (int) $order->subtotal_idr === (int) $product->price_per_day_idr;
    }

    /**
     * Build DOKU Checkout line items for the order.
     *
     * @return array<int, array{id: string, name: string, price: int, quantity: int}>
     */
    private function buildLineItems(Product $product, Order $order, bool $isPackageItem): array
    {
        $lineItems = [
            [
                'id' => 'PRODUCT-'.$product->id,
                'name' => $this->sanitizeDokuText((string) $product->name, 50),
                'price' => $isPackageItem ? (int) $order->subtotal_idr : (int) $product->price_per_day_idr,
                'quantity' => $isPackageItem ? 1 : (int) $order->duration_days,
            ],
        ];

        if ($order->deposit_idr > 0) {
            $lineItems[] = [
                'id' => 'DEPOSIT-POCKET-WIFI',
                'name' => 'Deposit Refundable Pocket WiFi',
                'price' => (int) $order->deposit_idr,
                'quantity' => 1,
            ];
        }

        return $lineItems;
    }

    /**
     * Verify a Midtrans webhook notification SHA-512 signature key.
     */
    public function verifySignature(string $orderId, string $statusCode, string $grossAmount, string $signatureKey): bool
    {
        $serverKey = config('services.midtrans.server_key');

        if (! is_string($serverKey) || trim($serverKey) === '') {
            return false;
        }

        $expected = hash('sha512', $orderId.$statusCode.$grossAmount.$serverKey);

        return hash_equals($expected, $signatureKey);
    }

    /**
     * Map Midtrans transaction_status and fraud_status into internal payment_status.
     */
    public function resolvePaymentStatus(string $transactionStatus, ?string $fraudStatus = null): string
    {
        return match (strtolower($transactionStatus)) {
            'settlement' => 'PAID',
            'capture' => strtolower((string) $fraudStatus) === 'challenge' ? 'PENDING' : 'PAID',
            'pending' => 'PENDING',
            'expire' => 'EXPIRED',
            'cancel', 'deny', 'failure' => 'FAILED',
            default => 'PENDING',
        };
    }
}

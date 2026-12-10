<?php

use App\Http\Controllers\Api\CheckoutController;
use App\Http\Controllers\Api\DokuWebhookController;
use App\Http\Controllers\Api\MidtransWebhookController;
use App\Http\Controllers\Api\N8nCallbackController;
use App\Http\Controllers\Api\OrderStatusController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->name('api.v1.')->group(function (): void {
    Route::post('/checkout', [CheckoutController::class, 'store'])->name('checkout.store');
    Route::get('/orders/{order_code}/status', [OrderStatusController::class, 'show'])->name('orders.status');
    Route::post('/webhooks/doku', [DokuWebhookController::class, 'handle'])->name('webhooks.doku');
    Route::post('/webhooks/midtrans', [MidtransWebhookController::class, 'handle'])->name('webhooks.midtrans');
    Route::post('/webhooks/n8n-callback', [N8nCallbackController::class, 'handle'])->name('webhooks.n8n-callback');
});

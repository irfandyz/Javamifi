<?php

use App\Http\Controllers\Web\Admin\AdminArticleController;
use App\Http\Controllers\Web\Admin\AdminAutomationLogController;
use App\Http\Controllers\Web\Admin\AdminDashboardController;
use App\Http\Controllers\Web\Admin\AdminOrderController;
use App\Http\Controllers\Web\Admin\AdminProductController;
use App\Http\Controllers\Web\StorefrontController;
use Illuminate\Support\Facades\Route;

Route::get('/', [StorefrontController::class, 'index'])->name('home');
Route::get('/pocket-wifi', [StorefrontController::class, 'pocketWifi'])->name('storefront.pocket-wifi');
Route::get('/esim', [StorefrontController::class, 'esim'])->name('storefront.esim');
Route::get('/javasim', [StorefrontController::class, 'javasim'])->name('storefront.javasim');
Route::get('/checkout/{product:slug}', [StorefrontController::class, 'checkout'])->name('storefront.checkout');
Route::get('/track', [StorefrontController::class, 'track'])->name('storefront.track');
Route::get('/orders/{order_code}', [StorefrontController::class, 'orderStatus'])->name('storefront.orders.show');
Route::get('/whats-new/{article:slug}', [StorefrontController::class, 'articleShow'])->name('storefront.articles.show');

Route::middleware(['auth', 'verified', 'admin'])->group(function (): void {
    Route::get('/dashboard', fn () => to_route('admin.dashboard'))->name('dashboard');
});

Route::middleware(['auth', 'verified', 'admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function (): void {
        Route::get('/dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');

        Route::get('/products', [AdminProductController::class, 'index'])->name('products.index');
        Route::get('/products/create', [AdminProductController::class, 'create'])->name('products.create');
        Route::post('/products', [AdminProductController::class, 'store'])->name('products.store');
        Route::get('/products/{product}/edit', [AdminProductController::class, 'edit'])->name('products.edit');
        Route::put('/products/{product}', [AdminProductController::class, 'update'])->name('products.update');
        Route::patch('/products/{product}/toggle', [AdminProductController::class, 'toggle'])->name('products.toggle');
        Route::delete('/products/{product}', [AdminProductController::class, 'destroy'])->name('products.destroy');

        Route::get('/articles', [AdminArticleController::class, 'index'])->name('articles.index');
        Route::get('/articles/create', [AdminArticleController::class, 'create'])->name('articles.create');
        Route::post('/articles', [AdminArticleController::class, 'store'])->name('articles.store');
        Route::get('/articles/{article}/edit', [AdminArticleController::class, 'edit'])->name('articles.edit');
        Route::put('/articles/{article}', [AdminArticleController::class, 'update'])->name('articles.update');
        Route::patch('/articles/{article}/toggle', [AdminArticleController::class, 'toggle'])->name('articles.toggle');
        Route::delete('/articles/{article}', [AdminArticleController::class, 'destroy'])->name('articles.destroy');

        Route::get('/orders', [AdminOrderController::class, 'index'])->name('orders.index');
        Route::post('/orders/{order}/retry-n8n', [AdminOrderController::class, 'retryN8n'])->name('orders.retry-n8n');

        Route::get('/automation-logs', [AdminAutomationLogController::class, 'index'])->name('automation-logs.index');
    });

require __DIR__.'/settings.php';

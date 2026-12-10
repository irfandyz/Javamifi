<?php

namespace App\Http\Controllers\Web\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreProductRequest;
use App\Http\Requests\Admin\UpdateProductRequest;
use App\Models\Product;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class AdminProductController extends Controller
{
    /**
     * Display the product catalog management page.
     */
    public function index(): Response
    {
        $products = Product::query()
            ->withCount('orders')
            ->latest('id')
            ->get()
            ->map(static fn (Product $product): array => [
                'id' => $product->id,
                'name' => $product->name,
                'slug' => $product->slug,
                'type' => $product->type,
                'country' => $product->country,
                'region_scope' => $product->region_scope,
                'quota_label' => $product->quota_label,
                'price_per_day_idr' => $product->price_per_day_idr,
                'deposit_idr' => $product->deposit_idr,
                'description' => $product->description,
                'specs' => $product->specs,
                'is_active' => $product->is_active,
                'orders_count' => (int) $product->orders_count,
                'created_at' => $product->created_at?->toIso8601String(),
                'updated_at' => $product->updated_at?->toIso8601String(),
            ])
            ->values()
            ->all();

        return Inertia::render('admin/products/index', [
            'products' => $products,
        ]);
    }

    /**
     * Store a newly created product in storage.
     */
    public function store(StoreProductRequest $request): RedirectResponse
    {
        $product = Product::query()->create($request->productAttributes());

        return back()->with('success', "Produk \"{$product->name}\" berhasil ditambahkan.");
    }

    /**
     * Update the specified product in storage.
     */
    public function update(UpdateProductRequest $request, Product $product): RedirectResponse
    {
        $product->update($request->productAttributes());

        return back()->with('success', "Produk \"{$product->name}\" berhasil diperbarui.");
    }

    /**
     * Toggle the active visibility status of the specified product.
     */
    public function toggle(Product $product): RedirectResponse
    {
        $product->update([
            'is_active' => ! $product->is_active,
        ]);

        $statusLabel = $product->is_active ? 'diaktifkan' : 'dinonaktifkan';

        return back()->with('success', "Produk \"{$product->name}\" berhasil {$statusLabel}.");
    }

    /**
     * Remove the specified product from storage when it has no order history.
     */
    public function destroy(Product $product): RedirectResponse
    {
        if ($product->orders()->exists()) {
            return back()->with(
                'error',
                'Produk tidak dapat dihapus karena memiliki riwayat pesanan. Nonaktifkan produk ini saja agar data transaksi tetap aman.',
            );
        }

        $productName = $product->name;
        $product->delete();

        return back()->with('success', "Produk \"{$productName}\" berhasil dihapus.");
    }
}

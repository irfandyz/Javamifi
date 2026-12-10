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
            ->map(fn (Product $product): array => $this->serializeProduct($product))
            ->values()
            ->all();

        return Inertia::render('admin/products/index', [
            'products' => $products,
        ]);
    }

    /**
     * Display the form for creating a new product.
     */
    public function create(): Response
    {
        return Inertia::render('admin/products/create');
    }

    /**
     * Store a newly created product in storage.
     */
    public function store(StoreProductRequest $request): RedirectResponse
    {
        $product = Product::query()->create($request->productAttributes());

        return to_route('admin.products.index')
            ->with('success', "Produk \"{$product->name}\" berhasil ditambahkan.");
    }

    /**
     * Display the form for editing the specified product.
     */
    public function edit(Product $product): Response
    {
        return Inertia::render('admin/products/edit', [
            'product' => $this->serializeProduct($product->loadCount('orders')),
        ]);
    }

    /**
     * Update the specified product in storage.
     */
    public function update(UpdateProductRequest $request, Product $product): RedirectResponse
    {
        $product->update($request->productAttributes());

        return to_route('admin.products.index')
            ->with('success', "Produk \"{$product->name}\" berhasil diperbarui.");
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

    /**
     * Serialize a Product model for Admin CMS Inertia props.
     *
     * @return array{
     *     id: int,
     *     name: string,
     *     slug: string,
     *     type: string,
     *     country: string,
     *     region_scope: string,
     *     quota_label: string,
     *     price_per_day_idr: int,
     *     deposit_idr: int,
     *     description: string,
     *     specs: array<string, mixed>|null,
     *     is_active: bool,
     *     orders_count: int,
     *     created_at: string|null,
     *     updated_at: string|null
     * }
     */
    private function serializeProduct(Product $product): array
    {
        return [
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
        ];
    }
}

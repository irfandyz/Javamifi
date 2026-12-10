<?php

namespace App\Http\Requests\Admin;

use App\Models\Product;
use App\Services\OrderPricingService;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Validation\Rule;

class UpdateProductRequest extends StoreProductRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        /** @var Product|null $product */
        $product = $this->route('product');

        return [
            ...parent::rules(),
            'slug' => [
                'nullable',
                'string',
                'max:140',
                'alpha_dash',
                Rule::unique('products', 'slug')->ignore($product?->id),
            ],
        ];
    }

    /**
     * Get the validated attributes ready for updating the Product model.
     *
     * @return array<string, mixed>
     */
    public function productAttributes(): array
    {
        /** @var Product $product */
        $product = $this->route('product');

        /** @var array<string, mixed> $validated */
        $validated = $this->validated();

        $type = (string) $validated['type'];
        $name = (string) $validated['name'];
        $requestedSlug = isset($validated['slug']) && is_string($validated['slug']) && $validated['slug'] !== ''
            ? $validated['slug']
            : null;

        return [
            'name' => $name,
            'slug' => $this->resolveUniqueSlug($requestedSlug, $name, $product->id),
            'type' => $type,
            'country' => (string) $validated['country'],
            'region_scope' => (string) $validated['region_scope'],
            'quota_label' => (string) $validated['quota_label'],
            'price_per_day_idr' => (int) $validated['price_per_day_idr'],
            'deposit_idr' => $type === 'pocket_wifi' ? OrderPricingService::POCKET_WIFI_DEPOSIT_IDR : 0,
            'description' => (string) $validated['description'],
            'is_active' => (bool) ($validated['is_active'] ?? $product->is_active),
            'specs' => $this->cleanSpecs($validated['specs'] ?? null),
        ];
    }
}

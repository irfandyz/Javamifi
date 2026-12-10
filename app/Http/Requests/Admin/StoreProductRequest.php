<?php

namespace App\Http\Requests\Admin;

use App\Models\Product;
use App\Services\OrderPricingService;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class StoreProductRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return (bool) $this->user()?->is_admin;
    }

    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        $slug = $this->input('slug');
        $specs = $this->input('specs');

        $normalizedSpecs = is_array($specs)
            ? array_map(
                static fn (mixed $value): mixed => $value === '' ? null : $value,
                $specs,
            )
            : null;

        $this->merge([
            'slug' => is_string($slug) && trim($slug) !== '' ? Str::slug($slug) : null,
            'is_active' => $this->has('is_active') ? $this->boolean('is_active') : true,
            'specs' => $normalizedSpecs,
        ]);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'slug' => ['nullable', 'string', 'max:140', 'alpha_dash', Rule::unique('products', 'slug')],
            'type' => ['required', 'string', Rule::in(['esim', 'pocket_wifi', 'javasim'])],
            'country' => ['required', 'string', 'max:80'],
            'region_scope' => ['required', 'string', Rule::in(['single', 'regional', 'global'])],
            'quota_label' => ['required', 'string', 'max:80'],
            'price_per_day_idr' => ['required', 'integer', 'min:1000', 'max:50000000'],
            'description' => ['required', 'string', 'max:1000'],
            'is_active' => ['boolean'],
            'specs' => ['nullable', 'array'],
            'specs.tier' => ['nullable', 'string', 'max:40'],
            'specs.pricing_mode' => ['nullable', 'string', Rule::in(['daily', 'package'])],
            'specs.validity_days' => ['nullable', 'integer', 'min:1', 'max:365'],
            'specs.min_days' => ['nullable', 'integer', 'min:1', 'max:30'],
            'specs.coverage_summary' => ['nullable', 'string', 'max:300'],
            'specs.network' => ['nullable', 'string', 'max:100'],
            'specs.max_devices' => ['nullable', 'integer', 'min:1', 'max:50'],
            'specs.battery_hours' => ['nullable', 'integer', 'min:1', 'max:72'],
            'specs.activation' => ['nullable', 'string', 'max:160'],
            'specs.fup_policy' => ['nullable', 'string', 'max:160'],
        ];
    }

    /**
     * Get the validated attributes ready for persisting a Product model.
     *
     * @return array<string, mixed>
     */
    public function productAttributes(): array
    {
        /** @var array<string, mixed> $validated */
        $validated = $this->validated();

        $type = (string) $validated['type'];
        $name = (string) $validated['name'];
        $requestedSlug = isset($validated['slug']) && is_string($validated['slug']) && $validated['slug'] !== ''
            ? $validated['slug']
            : null;

        $specs = $this->cleanSpecs($validated['specs'] ?? null);

        return [
            'name' => $name,
            'slug' => $this->resolveUniqueSlug($requestedSlug, $name),
            'type' => $type,
            'country' => (string) $validated['country'],
            'region_scope' => (string) $validated['region_scope'],
            'quota_label' => (string) $validated['quota_label'],
            'price_per_day_idr' => (int) $validated['price_per_day_idr'],
            'deposit_idr' => $type === 'pocket_wifi' ? OrderPricingService::POCKET_WIFI_DEPOSIT_IDR : 0,
            'description' => (string) $validated['description'],
            'is_active' => (bool) ($validated['is_active'] ?? true),
            'specs' => $specs,
        ];
    }

    /**
     * Clean optional specs array, stripping null values and normalizing integers.
     *
     * @param  array<string, mixed>|null  $specs
     * @return array<string, mixed>|null
     */
    protected function cleanSpecs(?array $specs): ?array
    {
        if ($specs === null) {
            return null;
        }

        $cleaned = [];

        foreach (['tier', 'pricing_mode', 'coverage_summary', 'network', 'activation', 'fup_policy'] as $stringKey) {
            if (isset($specs[$stringKey]) && is_string($specs[$stringKey]) && trim($specs[$stringKey]) !== '') {
                $cleaned[$stringKey] = trim($specs[$stringKey]);
            }
        }

        foreach (['validity_days', 'min_days', 'max_devices', 'battery_hours'] as $intKey) {
            if (isset($specs[$intKey]) && $specs[$intKey] !== '') {
                $cleaned[$intKey] = (int) $specs[$intKey];
            }
        }

        return $cleaned === [] ? null : $cleaned;
    }

    /**
     * Resolve a unique slug from the requested slug or generated from the product name.
     */
    protected function resolveUniqueSlug(?string $requestedSlug, string $name, ?int $ignoreProductId = null): string
    {
        $base = Str::limit(Str::slug($requestedSlug ?? $name), 130, '');

        if ($base === '') {
            $base = 'produk-javamifi';
        }

        $candidate = $base;
        $suffix = 2;

        while (
            Product::query()
                ->where('slug', $candidate)
                ->when($ignoreProductId !== null, fn ($query) => $query->where('id', '!=', $ignoreProductId))
                ->exists()
        ) {
            $candidate = "{$base}-{$suffix}";
            $suffix++;
        }

        return $candidate;
    }
}

<?php

namespace App\Http\Requests\Api;

use App\Models\Product;
use App\Services\OrderPricingService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreCheckoutRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'customer_name' => ['required', 'string', 'max:120'],
            'customer_email' => ['required', 'email:rfc', 'max:150'],
            'customer_whatsapp' => ['required', 'string', 'min:8', 'max:25'],
            'departure_date' => ['required', 'date', 'after_or_equal:today'],
            'duration_days' => ['required', 'integer', 'min:1', 'max:365'],
            'delivery_method' => ['required', 'string', 'in:digital,airport_pickup,home_delivery'],
            'delivery_address' => ['nullable', 'string', 'max:500', 'required_if:delivery_method,home_delivery'],
            'payment_method' => [
                'required',
                'string',
                'in:VIRTUAL_ACCOUNT_BCA,VIRTUAL_ACCOUNT_BANK_MANDIRI,VIRTUAL_ACCOUNT_BRI,VIRTUAL_ACCOUNT_BNI,VIRTUAL_ACCOUNT_BANK_PERMATA,EMONEY_DANA,EMONEY_SHOPEE_PAY,EMONEY_OVO,EMONEY_LINKAJA,CREDIT_CARD',
            ],
        ];
    }

    /**
     * Get the "after" validation callables for the request.
     *
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                if ($validator->errors()->hasAny(['product_id', 'delivery_method'])) {
                    return;
                }

                $product = Product::query()->find($this->integer('product_id'));

                if (! $product instanceof Product || ! $product->is_active) {
                    $validator->errors()->add('product_id', 'The selected product is not currently available.');

                    return;
                }

                $deliveryMethod = $this->string('delivery_method')->toString();

                if ($product->type === 'esim' && $deliveryMethod !== 'digital') {
                    $validator->errors()->add('delivery_method', 'eSIM products require the digital delivery method.');
                }

                if (in_array($product->type, ['pocket_wifi', 'javasim'], true) && ! in_array($deliveryMethod, ['airport_pickup', 'home_delivery'], true)) {
                    $validator->errors()->add('delivery_method', 'Physical products (Pocket WiFi and JavaSIM) require airport_pickup or home_delivery.');
                }

                if ($product->type === 'pocket_wifi' && ! $validator->errors()->has('duration_days')) {
                    $durationDays = $this->integer('duration_days');

                    if ($durationDays < OrderPricingService::POCKET_WIFI_MIN_DAYS) {
                        $validator->errors()->add('duration_days', 'Minimal sewa Pocket WiFi adalah 3 hari.');
                    } elseif ($durationDays > 30) {
                        $validator->errors()->add('duration_days', 'Maksimal sewa Pocket WiFi adalah 30 hari.');
                    }
                }
            },
        ];
    }
}

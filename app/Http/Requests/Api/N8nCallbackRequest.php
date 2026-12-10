<?php

namespace App\Http\Requests\Api;

use App\Services\N8nAutomationService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\Exceptions\HttpResponseException;

class N8nCallbackRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        $expectedSecret = config('services.n8n.callback_secret');
        $providedSecret = $this->header('X-N8N-Webhook-Secret');

        return is_string($expectedSecret)
            && trim($expectedSecret) !== ''
            && is_string($providedSecret)
            && hash_equals($expectedSecret, $providedSecret);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'order_code' => ['required', 'string', 'exists:orders,order_code'],
            'fulfillment_code' => ['nullable', 'string', 'max:255', 'required_if:status,FULFILLED'],
            'status' => ['required', 'string', 'in:PROCESSING,FULFILLED,FAILED'],
        ];
    }

    /**
     * Handle a failed authorization attempt by logging and returning HTTP 401.
     */
    protected function failedAuthorization(): void
    {
        /** @var array<string, mixed> $payload */
        $payload = $this->all();

        app(N8nAutomationService::class)->logInbound(
            direction: 'inbound_callback',
            endpoint: $this->path(),
            payload: $payload,
            status: 'failed',
            order: null,
            responseStatus: 401,
            errorMessage: 'Invalid or missing X-N8N-Webhook-Secret header.',
        );

        throw new HttpResponseException(response()->json([
            'status' => 'error',
            'data' => null,
            'message' => 'Unauthorized webhook secret.',
        ], 401));
    }
}

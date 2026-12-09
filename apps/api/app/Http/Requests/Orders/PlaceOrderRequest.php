<?php

namespace App\Http\Requests\Orders;

use App\Actions\Orders\PlaceOrderInput;
use App\Http\Requests\ApiFormRequest;

final class PlaceOrderRequest extends ApiFormRequest
{
    public function rules(): array
    {
        return [
            'customerName' => ['required', 'string', 'min:2', 'max:120'],
            'customerPhone' => ['required', 'string', 'min:6', 'max:32', 'regex:/^[0-9+() -]+$/'],
            'customerAddress' => ['required', 'string', 'min:5', 'max:500'],
            'items' => ['required', 'array', 'min:1', 'max:'.config('minishop.limits.checkout_max_items')],
            'items.*.productId' => ['required', 'ulid'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:'.config('minishop.limits.checkout_max_quantity')],
        ];
    }

    public function toInput(): PlaceOrderInput
    {
        $input = $this->validated();

        return new PlaceOrderInput(
            customerName: $input['customerName'],
            customerPhone: $input['customerPhone'],
            customerAddress: $input['customerAddress'],
            items: array_map(
                fn (array $item): array => [
                    'productId' => strtolower($item['productId']),
                    'quantity' => (int) $item['quantity'],
                ],
                array_values($input['items']),
            ),
        );
    }
}

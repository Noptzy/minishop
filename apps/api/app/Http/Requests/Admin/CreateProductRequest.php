<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\ApiFormRequest;
use App\Http\Requests\Concerns\ProductFields;

final class CreateProductRequest extends ApiFormRequest
{
    use ProductFields;

    public function rules(): array
    {
        return [
            ...$this->productFieldRules(),
            'stock' => ['required', 'integer', 'min:0', 'max:'.config('minishop.limits.product_max_stock')],
        ];
    }

    public function productAttributes(): array
    {
        return $this->productFieldAttributes() + ['stock' => (int) $this->validated('stock')];
    }
}

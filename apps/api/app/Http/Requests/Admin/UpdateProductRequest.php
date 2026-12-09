<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\ApiFormRequest;
use App\Http\Requests\Concerns\ProductFields;

final class UpdateProductRequest extends ApiFormRequest
{
    use ProductFields;

    public function rules(): array
    {
        return [
            ...$this->productFieldRules(),
            'version' => ['required', 'integer', 'min:1'],
        ];
    }

    public function productAttributes(): array
    {
        return $this->productFieldAttributes();
    }

    public function expectedVersion(): int
    {
        return (int) $this->validated('version');
    }
}

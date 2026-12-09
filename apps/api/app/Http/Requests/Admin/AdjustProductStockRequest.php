<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\ApiFormRequest;

final class AdjustProductStockRequest extends ApiFormRequest
{
    public function rules(): array
    {
        $limit = (int) config('minishop.limits.stock_adjustment_max');

        return [
            'delta' => ['required', 'integer', 'not_in:0', "min:-{$limit}", "max:{$limit}"],
            'reason' => ['nullable', 'string', 'max:200'],
        ];
    }

    public function delta(): int
    {
        return (int) $this->validated('delta');
    }

    public function reason(): ?string
    {
        return $this->validated('reason');
    }
}

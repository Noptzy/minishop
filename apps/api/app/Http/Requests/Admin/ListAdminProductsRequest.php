<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\ListRequest;
use Illuminate\Validation\Rule;

final class ListAdminProductsRequest extends ListRequest
{
    protected function sortColumns(): array
    {
        return [
            'createdAt' => 'created_at',
            'updatedAt' => 'updated_at',
            'name' => 'name',
            'price' => 'price',
            'stock' => 'stock',
            'sold' => 'sold_count',
        ];
    }

    protected function filterRules(): array
    {
        return [
            'category' => ['sometimes', 'string', 'exists:categories,slug'],
            'trashed' => ['sometimes', 'string', Rule::in(['without', 'only', 'with'])],
        ];
    }
}

<?php

namespace App\Http\Requests\Catalog;

use App\Http\Requests\ListRequest;

final class ListProductsRequest extends ListRequest
{
    protected function sortColumns(): array
    {
        return ['createdAt' => 'created_at', 'name' => 'name', 'price' => 'price', 'sold' => 'sold_count'];
    }

    protected function filterRules(): array
    {
        return ['category' => ['sometimes', 'string', 'exists:categories,slug']];
    }
}

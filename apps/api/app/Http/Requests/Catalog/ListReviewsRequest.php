<?php

namespace App\Http\Requests\Catalog;

use App\Http\Requests\ListRequest;

final class ListReviewsRequest extends ListRequest
{
    protected function sortColumns(): array
    {
        return ['createdAt' => 'created_at', 'rating' => 'rating'];
    }

    protected function filterRules(): array
    {
        return [
            'productId' => ['sometimes', 'ulid', 'exists:products,id'],
            'rating' => ['sometimes', 'integer', 'between:1,5'],
        ];
    }
}

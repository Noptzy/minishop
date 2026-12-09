<?php

namespace App\Http\Requests\Catalog;

use App\Http\Requests\ListRequest;

final class ListCategoriesRequest extends ListRequest
{
    protected function sortColumns(): array
    {
        return ['createdAt' => 'created_at', 'name' => 'name'];
    }

    protected function filterRules(): array
    {
        return [];
    }
}

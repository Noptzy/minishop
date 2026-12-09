<?php

namespace App\Http\Requests\Orders;

use App\Http\Requests\ListRequest;

final class ListOrdersRequest extends ListRequest
{
    protected function sortColumns(): array
    {
        return ['createdAt' => 'created_at', 'total' => 'total'];
    }

    protected function filterRules(): array
    {
        return [];
    }

    protected function defaultRange(): ?string
    {
        return '7d';
    }
}

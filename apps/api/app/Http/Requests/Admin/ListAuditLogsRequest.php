<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\ListRequest;
use Illuminate\Validation\Rule;

final class ListAuditLogsRequest extends ListRequest
{
    protected function sortColumns(): array
    {
        return ['createdAt' => 'created_at'];
    }

    protected function filterRules(): array
    {
        return [
            'entityType' => ['sometimes', 'string', Rule::in(['product'])],
            'entityId' => ['sometimes', 'ulid'],
        ];
    }

    protected function defaultRange(): ?string
    {
        return '7d';
    }
}

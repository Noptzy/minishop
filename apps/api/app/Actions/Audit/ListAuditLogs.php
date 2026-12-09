<?php

namespace App\Actions\Audit;

use App\Models\AuditLog;
use App\Support\Listing\ListQuery;
use App\Support\Listing\Page;
use App\Support\Listing\PageFetcher;

final class ListAuditLogs
{
    public function __construct(private readonly PageFetcher $pages) {}

    public function execute(ListQuery $list, ?string $entityType, ?string $entityId): Page
    {
        $query = AuditLog::query();

        if ($entityType !== null) {
            $query->where('entity_type', $entityType);
        }

        if ($entityId !== null) {
            $query->where('entity_id', $entityId);
        }

        if ($list->range !== null) {
            $query->whereBetween('created_at', $list->range);
        }

        return $this->pages->fetch($query, $list);
    }
}

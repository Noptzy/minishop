<?php

namespace App\Http\Controllers\Api\V1\Admin\Audit;

use App\Actions\Audit\ListAuditLogs;
use App\Http\Requests\Admin\ListAuditLogsRequest;
use App\Http\Resources\AuditLogResource;
use App\Http\Responses\PageResponse;
use Dedoc\Scramble\Attributes\Response;
use Illuminate\Http\JsonResponse;

final class ListAuditLogsController
{
    #[Response(200, type: 'array{data: list<AuditLogResource>, meta: '.PageResponse::META_SHAPE.'}')]
    public function __invoke(ListAuditLogsRequest $request, ListAuditLogs $listAuditLogs): JsonResponse
    {
        $page = $listAuditLogs->execute(
            $request->listQuery(),
            $request->validated('entityType'),
            $request->validated('entityId'),
        );

        return PageResponse::make($page, AuditLogResource::class, $request);
    }
}

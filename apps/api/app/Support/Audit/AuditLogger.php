<?php

namespace App\Support\Audit;

use App\Models\AuditLog;
use App\Models\User;

final class AuditLogger
{
    public function record(
        User $actor,
        string $entityType,
        string $entityId,
        string $action,
        ?array $before,
        ?array $after,
    ): void {
        AuditLog::query()->create([
            'actor_id' => $actor->id,
            'entity_type' => $entityType,
            'entity_id' => $entityId,
            'action' => $action,
            'before' => $before,
            'after' => $after,
        ]);
    }
}

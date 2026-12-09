<?php

namespace App\Http\Resources;

use Dedoc\Scramble\Attributes\SchemaName;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

#[SchemaName('AuditLog')]
class AuditLogResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'actorId' => $this->actor_id,
            'entityType' => $this->entity_type,
            'entityId' => $this->entity_id,
            'action' => $this->action,
            'before' => $this->before,
            'after' => $this->after,
            'createdAt' => $this->created_at?->toIso8601String(),
        ];
    }
}

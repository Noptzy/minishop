<?php

namespace App\Http\Resources;

use App\Enums\FunnelStage;
use Dedoc\Scramble\Attributes\SchemaName;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

#[SchemaName('DashboardFunnelStage')]
class DashboardFunnelStageResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'stage' => FunnelStage::from($this['stage']->value),
            'count' => (int) $this['count'],
        ];
    }
}

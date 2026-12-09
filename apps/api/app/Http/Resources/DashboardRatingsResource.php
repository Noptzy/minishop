<?php

namespace App\Http\Resources;

use Dedoc\Scramble\Attributes\SchemaName;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

#[SchemaName('DashboardRatings')]
class DashboardRatingsResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'total' => (int) $this['total'],
            'average' => $this['average'] === null ? null : (float) $this['average'],
            'distribution' => RatingBreakdownResource::collection($this['distribution']),
        ];
    }
}

<?php

namespace App\Http\Resources;

use Dedoc\Scramble\Attributes\SchemaName;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

#[SchemaName('RatingBreakdown')]
class RatingBreakdownResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'stars' => (int) $this['stars'],
            'count' => (int) $this['count'],
        ];
    }
}

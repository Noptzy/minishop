<?php

namespace App\Http\Resources;

use Dedoc\Scramble\Attributes\SchemaName;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

#[SchemaName('DashboardHeatCell')]
class DashboardHeatCellResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'weekday' => (int) $this['weekday'],
            'slot' => (int) $this['slot'],
            'orders' => (int) $this['orders'],
        ];
    }
}

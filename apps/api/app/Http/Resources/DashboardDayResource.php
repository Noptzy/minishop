<?php

namespace App\Http\Resources;

use Dedoc\Scramble\Attributes\SchemaName;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

#[SchemaName('DashboardDay')]
class DashboardDayResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'date' => (string) $this['date'],
            'orders' => (int) $this['orders'],
            'revenue' => (int) $this['revenue'],
        ];
    }
}

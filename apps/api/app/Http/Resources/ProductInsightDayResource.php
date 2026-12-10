<?php

namespace App\Http\Resources;

use Dedoc\Scramble\Attributes\SchemaName;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

#[SchemaName('ProductInsightDay')]
class ProductInsightDayResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'date' => (string) $this['date'],
            'orders' => (int) $this['orders'],
            'unitsSold' => (int) $this['unitsSold'],
            'revenue' => (int) $this['revenue'],
        ];
    }
}

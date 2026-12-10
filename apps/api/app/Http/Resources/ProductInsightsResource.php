<?php

namespace App\Http\Resources;

use Dedoc\Scramble\Attributes\SchemaName;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

#[SchemaName('ProductInsights')]
class ProductInsightsResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'productId' => (string) $this->product->id,
            'range' => (string) $this->period->label,
            'from' => $this->period->from->toIso8601String(),
            'to' => $this->period->to->toIso8601String(),
            'totals' => $this->totalsOf($this->totals),
            'previousTotals' => $this->totalsOf($this->previousTotals),
            'daily' => ProductInsightDayResource::collection($this->daily),
            'previousDaily' => ProductInsightDayResource::collection($this->previousDaily),
        ];
    }

    private function totalsOf(array $totals): array
    {
        return [
            'orders' => (int) $totals['orders'],
            'unitsSold' => (int) $totals['unitsSold'],
            'revenue' => (int) $totals['revenue'],
        ];
    }
}

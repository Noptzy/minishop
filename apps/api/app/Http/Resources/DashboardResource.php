<?php

namespace App\Http\Resources;

use Dedoc\Scramble\Attributes\SchemaName;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

#[SchemaName('Dashboard')]
class DashboardResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'range' => (string) $this->period->label,
            'from' => $this->period->from->toIso8601String(),
            'to' => $this->period->to->toIso8601String(),
            'totals' => $this->totalsOf($this->totals),
            'previousTotals' => $this->totalsOf($this->previousTotals),
            'daily' => DashboardDayResource::collection($this->daily),
            'previousDaily' => DashboardDayResource::collection($this->previousDaily),
            'topProducts' => DashboardProductResource::collection($this->topProducts),
            'categories' => DashboardCategoryResource::collection($this->categories),
            'inventory' => [
                'activeProducts' => (int) $this->inventory['activeProducts'],
                'outOfStock' => (int) $this->inventory['outOfStock'],
                'lowStock' => (int) $this->inventory['lowStock'],
                'healthy' => (int) $this->inventory['healthy'],
                'lowStockThreshold' => (int) $this->inventory['lowStockThreshold'],
            ],
            'heatmap' => DashboardHeatCellResource::collection($this->heatmap),
            'ratings' => DashboardRatingsResource::make($this->ratings),
            'funnel' => DashboardFunnelStageResource::collection($this->funnel),
        ];
    }

    private function totalsOf(array $totals): array
    {
        return [
            'orders' => (int) $totals['orders'],
            'revenue' => (int) $totals['revenue'],
            'itemsSold' => (int) $totals['itemsSold'],
            'averageOrderValue' => (int) $totals['averageOrderValue'],
        ];
    }
}

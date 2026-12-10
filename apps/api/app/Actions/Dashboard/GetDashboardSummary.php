<?php

namespace App\Actions\Dashboard;

use App\Actions\Dashboard\Queries\CategorySales;
use App\Actions\Dashboard\Queries\DailySales;
use App\Actions\Dashboard\Queries\InventoryHealth;
use App\Actions\Dashboard\Queries\OrderHeatmap;
use App\Actions\Dashboard\Queries\ProductFunnel;
use App\Actions\Dashboard\Queries\ReviewRatings;
use App\Actions\Dashboard\Queries\SalesTotals;
use App\Actions\Dashboard\Queries\TopProducts;

final class GetDashboardSummary
{
    public function __construct(
        private readonly SalesTotals $totals,
        private readonly DailySales $daily,
        private readonly TopProducts $topProducts,
        private readonly CategorySales $categories,
        private readonly InventoryHealth $inventory,
        private readonly OrderHeatmap $heatmap,
        private readonly ReviewRatings $ratings,
        private readonly ProductFunnel $funnel,
    ) {}

    public function execute(DashboardPeriod $period): DashboardSummary
    {
        return new DashboardSummary(
            period: $period,
            totals: $this->totals->between($period->from, $period->to),
            previousTotals: $this->totals->between($period->previousFrom, $period->from->subSecond()),
            daily: $this->daily->over($period),
            previousDaily: $this->daily->over($period->previous()),
            topProducts: $this->topProducts->between(
                $period->from,
                $period->to,
                (int) config('minishop.limits.dashboard_top_products'),
            ),
            categories: $this->categories->between($period->from, $period->to),
            inventory: $this->inventory->snapshot(),
            heatmap: $this->heatmap->between($period->from, $period->to),
            ratings: $this->ratings->snapshot(),
            funnel: $this->funnel->between($period->from, $period->to),
        );
    }
}

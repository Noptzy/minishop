<?php

namespace App\Actions\Dashboard;

final readonly class DashboardSummary
{
    public function __construct(
        public DashboardPeriod $period,
        public array $totals,
        public array $previousTotals,
        public array $daily,
        public array $previousDaily,
        public array $topProducts,
        public array $categories,
        public array $inventory,
        public array $heatmap,
        public array $ratings,
        public array $funnel,
    ) {}
}

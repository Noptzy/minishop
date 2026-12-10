<?php

namespace App\Actions\Dashboard;

final readonly class DashboardSummary
{
    public function __construct(
        public DashboardPeriod $period,
        public array $totals,
        public array $previousTotals,
        public array $daily,
        public array $topProducts,
        public array $categories,
        public array $inventory,
    ) {}
}

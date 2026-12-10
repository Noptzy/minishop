<?php

namespace App\Actions\Products;

use App\Actions\Dashboard\DashboardPeriod;
use App\Models\Product;

final readonly class ProductInsights
{
    public function __construct(
        public Product $product,
        public DashboardPeriod $period,
        public array $totals,
        public array $previousTotals,
        public array $daily,
        public array $previousDaily,
    ) {}
}

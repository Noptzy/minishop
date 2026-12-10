<?php

namespace App\Actions\Products;

use App\Actions\Catalog\FindProduct;
use App\Actions\Dashboard\DashboardPeriod;
use App\Actions\Products\Queries\ProductSales;

final class GetProductInsights
{
    public function __construct(
        private readonly FindProduct $findProduct,
        private readonly ProductSales $sales,
    ) {}

    public function execute(string $productId, DashboardPeriod $period): ProductInsights
    {
        $product = $this->findProduct->execute($productId, withTrashed: true);

        return new ProductInsights(
            product: $product,
            period: $period,
            totals: $this->sales->between($product->id, $period->from, $period->to),
            previousTotals: $this->sales->between($product->id, $period->previousFrom, $period->from->subSecond()),
            daily: $this->sales->daily($product->id, $period),
            previousDaily: $this->sales->daily($product->id, $period->previous()),
        );
    }
}

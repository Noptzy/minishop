<?php

namespace App\Http\Controllers\Api\V1\Admin\Products;

use App\Actions\Products\GetProductInsights;
use App\Http\Requests\Admin\ShowProductInsightsRequest;
use App\Http\Resources\ProductInsightsResource;

final class ShowProductInsightsController
{
    public function __invoke(
        string $product,
        ShowProductInsightsRequest $request,
        GetProductInsights $getProductInsights,
    ): ProductInsightsResource {
        return ProductInsightsResource::make($getProductInsights->execute($product, $request->period()));
    }
}

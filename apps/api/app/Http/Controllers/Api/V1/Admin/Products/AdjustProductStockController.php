<?php

namespace App\Http\Controllers\Api\V1\Admin\Products;

use App\Actions\Catalog\FindProduct;
use App\Actions\Products\AdjustProductStock;
use App\Http\Requests\Admin\AdjustProductStockRequest;
use App\Http\Resources\ProductResource;

final class AdjustProductStockController
{
    public function __invoke(
        string $product,
        AdjustProductStockRequest $request,
        AdjustProductStock $adjustProductStock,
        FindProduct $findProduct,
    ): ProductResource {
        $adjustProductStock->execute($request->user(), $product, $request->delta(), $request->reason());

        return ProductResource::make($findProduct->execute($product));
    }
}

<?php

namespace App\Http\Controllers\Api\V1\Catalog;

use App\Actions\Catalog\FindProduct;
use App\Http\Resources\ProductResource;

final class ShowProductController
{
    public function __invoke(string $product, FindProduct $findProduct): ProductResource
    {
        return ProductResource::make($findProduct->execute($product));
    }
}

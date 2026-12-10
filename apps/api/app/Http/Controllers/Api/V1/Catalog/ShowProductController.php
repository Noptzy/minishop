<?php

namespace App\Http\Controllers\Api\V1\Catalog;

use App\Actions\Catalog\FindProduct;
use App\Actions\Catalog\RatingBreakdown;
use App\Http\Resources\ProductResource;

final class ShowProductController
{
    public function __invoke(string $product, FindProduct $findProduct, RatingBreakdown $ratingBreakdown): ProductResource
    {
        $found = $findProduct->execute($product);
        $found->setAttribute('rating_breakdown', $ratingBreakdown->for($found->id));

        return ProductResource::make($found);
    }
}

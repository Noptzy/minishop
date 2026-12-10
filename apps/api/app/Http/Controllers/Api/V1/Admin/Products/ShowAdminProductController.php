<?php

namespace App\Http\Controllers\Api\V1\Admin\Products;

use App\Actions\Catalog\FindProduct;
use App\Actions\Catalog\RatingBreakdown;
use App\Http\Resources\ProductResource;

final class ShowAdminProductController
{
    public function __invoke(string $product, FindProduct $findProduct, RatingBreakdown $ratingBreakdown): ProductResource
    {
        $found = $findProduct->execute($product, withTrashed: true);
        $found->setAttribute('rating_breakdown', $ratingBreakdown->for($found->id));

        return ProductResource::make($found);
    }
}

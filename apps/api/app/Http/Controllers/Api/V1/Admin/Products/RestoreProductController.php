<?php

namespace App\Http\Controllers\Api\V1\Admin\Products;

use App\Actions\Catalog\FindProduct;
use App\Actions\Products\RestoreProduct;
use App\Http\Resources\ProductResource;
use Illuminate\Http\Request;

final class RestoreProductController
{
    public function __invoke(
        string $product,
        Request $request,
        RestoreProduct $restoreProduct,
        FindProduct $findProduct,
    ): ProductResource {
        $restoreProduct->execute($request->user(), $product);

        return ProductResource::make($findProduct->execute($product));
    }
}

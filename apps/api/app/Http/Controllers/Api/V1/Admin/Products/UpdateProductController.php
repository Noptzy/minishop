<?php

namespace App\Http\Controllers\Api\V1\Admin\Products;

use App\Actions\Catalog\FindProduct;
use App\Actions\Products\UpdateProduct;
use App\Http\Requests\Admin\UpdateProductRequest;
use App\Http\Resources\ProductResource;

final class UpdateProductController
{
    public function __invoke(
        string $product,
        UpdateProductRequest $request,
        UpdateProduct $updateProduct,
        FindProduct $findProduct,
    ): ProductResource {
        $updateProduct->execute(
            $request->user(),
            $product,
            $request->productAttributes(),
            $request->imageUrls(),
            $request->expectedVersion(),
        );

        return ProductResource::make($findProduct->execute($product));
    }
}

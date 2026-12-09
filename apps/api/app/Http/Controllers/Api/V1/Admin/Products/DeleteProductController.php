<?php

namespace App\Http\Controllers\Api\V1\Admin\Products;

use App\Actions\Products\DeleteProduct;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

final class DeleteProductController
{
    public function __invoke(string $product, Request $request, DeleteProduct $deleteProduct): Response
    {
        $deleteProduct->execute($request->user(), $product);

        return response()->noContent();
    }
}

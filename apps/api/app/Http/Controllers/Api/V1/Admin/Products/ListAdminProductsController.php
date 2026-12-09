<?php

namespace App\Http\Controllers\Api\V1\Admin\Products;

use App\Actions\Catalog\ListProducts;
use App\Http\Requests\Admin\ListAdminProductsRequest;
use App\Http\Resources\ProductResource;
use App\Http\Responses\PageResponse;
use Dedoc\Scramble\Attributes\Response;
use Illuminate\Http\JsonResponse;

final class ListAdminProductsController
{
    #[Response(200, type: 'array{data: list<ProductResource>, meta: '.PageResponse::META_SHAPE.'}')]
    public function __invoke(ListAdminProductsRequest $request, ListProducts $listProducts): JsonResponse
    {
        $page = $listProducts->execute(
            $request->listQuery(),
            $request->validated('category'),
            $request->validated('trashed', 'without'),
        );

        return PageResponse::make($page, ProductResource::class, $request);
    }
}

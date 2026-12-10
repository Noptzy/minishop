<?php

namespace App\Http\Controllers\Api\V1\Catalog;

use App\Actions\Catalog\ListProducts;
use App\Http\Requests\Catalog\ListProductsRequest;
use App\Http\Resources\ProductResource;
use App\Http\Responses\PageResponse;
use Dedoc\Scramble\Attributes\Response;
use Illuminate\Http\JsonResponse;

final class ListProductsController
{
    #[Response(200, type: 'array{data: list<ProductResource>, meta: '.PageResponse::META_SHAPE.'}')]
    public function __invoke(ListProductsRequest $request, ListProducts $listProducts): JsonResponse
    {
        $page = $listProducts->execute($request->listQuery(), $request->validated('category'), filters: $request->productFilters());

        return PageResponse::make($page, ProductResource::class, $request);
    }
}

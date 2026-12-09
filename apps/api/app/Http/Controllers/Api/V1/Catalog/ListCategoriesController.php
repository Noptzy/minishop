<?php

namespace App\Http\Controllers\Api\V1\Catalog;

use App\Actions\Catalog\ListCategories;
use App\Http\Requests\Catalog\ListCategoriesRequest;
use App\Http\Resources\CategoryResource;
use App\Http\Responses\PageResponse;
use Dedoc\Scramble\Attributes\Response;
use Illuminate\Http\JsonResponse;

final class ListCategoriesController
{
    #[Response(200, type: 'array{data: list<CategoryResource>, meta: '.PageResponse::META_SHAPE.'}')]
    public function __invoke(ListCategoriesRequest $request, ListCategories $listCategories): JsonResponse
    {
        return PageResponse::make($listCategories->execute($request->listQuery()), CategoryResource::class, $request);
    }
}

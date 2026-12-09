<?php

namespace App\Http\Controllers\Api\V1\Admin\Products;

use App\Actions\Catalog\FindProduct;
use App\Actions\Products\CreateProduct;
use App\Http\Middleware\RequireIdempotencyKey;
use App\Http\Requests\Admin\CreateProductRequest;
use App\Http\Resources\ProductResource;
use App\Http\Responses\IdempotentResponse;
use Dedoc\Scramble\Attributes\HeaderParameter;
use Dedoc\Scramble\Attributes\IgnoreResponse;
use Dedoc\Scramble\Attributes\Response;
use Illuminate\Http\JsonResponse;

final class CreateProductController
{
    #[HeaderParameter(RequireIdempotencyKey::HEADER, 'Unique key for this create attempt. Send the same key when retrying.', required: true, type: 'string')]
    #[IgnoreResponse(200)]
    #[Response(201, 'The created product. A repeated key returns the same product with the Idempotent-Replayed header.', type: 'array{data: ProductResource}')]
    public function __invoke(
        CreateProductRequest $request,
        CreateProduct $createProduct,
        FindProduct $findProduct,
    ): JsonResponse {
        $result = $createProduct->execute(
            $request->user(),
            $request->productAttributes(),
            $request->imageUrls(),
            $request->attributes->getString(RequireIdempotencyKey::ATTRIBUTE),
        );

        return IdempotentResponse::make(
            ProductResource::make($findProduct->execute($result->resourceId, withTrashed: true)),
            $result,
        );
    }
}

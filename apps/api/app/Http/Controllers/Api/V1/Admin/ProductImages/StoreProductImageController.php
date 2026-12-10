<?php

namespace App\Http\Controllers\Api\V1\Admin\ProductImages;

use App\Actions\ProductImages\StoreProductImage;
use App\Http\Requests\Admin\StoreProductImageRequest;
use App\Http\Resources\ProductImageResource;
use Dedoc\Scramble\Attributes\IgnoreResponse;
use Dedoc\Scramble\Attributes\Response;
use Illuminate\Http\JsonResponse;

final class StoreProductImageController
{
    #[IgnoreResponse(200)]
    #[Response(201, 'The stored image. Sending the same bytes again returns the same URL without storing a second copy.', type: 'array{data: ProductImageResource}')]
    public function __invoke(StoreProductImageRequest $request, StoreProductImage $storeProductImage): JsonResponse
    {
        return ProductImageResource::make($storeProductImage->execute($request->uploadedImage()))
            ->response()
            ->setStatusCode(201);
    }
}

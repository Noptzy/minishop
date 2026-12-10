<?php

namespace App\Http\Controllers\Api\V1\Reviews;

use App\Actions\Reviews\ListReviews;
use App\Http\Requests\Catalog\ListReviewsRequest;
use App\Http\Resources\ReviewResource;
use App\Http\Responses\PageResponse;
use Dedoc\Scramble\Attributes\Response;
use Illuminate\Http\JsonResponse;

final class ListReviewsController
{
    #[Response(200, type: 'array{data: list<ReviewResource>, meta: '.PageResponse::META_SHAPE.'}')]
    public function __invoke(ListReviewsRequest $request, ListReviews $listReviews): JsonResponse
    {
        $rating = $request->validated('rating');

        $page = $listReviews->execute(
            $request->listQuery(),
            $request->validated('productId'),
            $rating === null ? null : (int) $rating,
        );

        return PageResponse::make($page, ReviewResource::class, $request);
    }
}

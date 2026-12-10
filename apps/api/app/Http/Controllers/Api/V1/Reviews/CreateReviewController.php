<?php

namespace App\Http\Controllers\Api\V1\Reviews;

use App\Actions\Reviews\CreateReview;
use App\Actions\Reviews\FindReview;
use App\Http\Middleware\RequireIdempotencyKey;
use App\Http\Requests\Catalog\CreateReviewRequest;
use App\Http\Resources\ReviewResource;
use App\Http\Responses\IdempotentResponse;
use Dedoc\Scramble\Attributes\HeaderParameter;
use Dedoc\Scramble\Attributes\IgnoreResponse;
use Dedoc\Scramble\Attributes\Response;
use Illuminate\Http\JsonResponse;

final class CreateReviewController
{
    #[HeaderParameter(RequireIdempotencyKey::HEADER, 'Unique key for this review. Send the same key when retrying so one review is never counted twice.', required: true, type: 'string')]
    #[IgnoreResponse(200)]
    #[Response(201, 'The created review. A repeated key returns the same review with the Idempotent-Replayed header.', type: 'array{data: ReviewResource}')]
    public function __invoke(string $product, CreateReviewRequest $request, CreateReview $createReview, FindReview $findReview): JsonResponse
    {
        $result = $createReview->execute(
            $request->toInput(strtolower($product)),
            $request->attributes->getString(RequireIdempotencyKey::ATTRIBUTE),
        );

        return IdempotentResponse::make(ReviewResource::make($findReview->execute($result->resourceId)), $result);
    }
}

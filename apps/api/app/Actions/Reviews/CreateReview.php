<?php

namespace App\Actions\Reviews;

use App\Exceptions\ApiException;
use App\Models\ProductReview;
use App\Support\Idempotency\Created;
use App\Support\Idempotency\IdempotentExecutor;
use App\Support\Idempotency\IdempotentResult;
use App\Support\Idempotency\RequestFingerprint;
use Illuminate\Support\Facades\DB;

final class CreateReview
{
    private const REGISTER_RATING = 'UPDATE products SET rating_count = rating_count + 1, rating_sum = rating_sum + ? '
        .'WHERE id = ? AND deleted_at IS NULL';

    public function __construct(private readonly IdempotentExecutor $idempotency) {}

    public function execute(ReviewInput $input, string $idempotencyKey): IdempotentResult
    {
        return $this->idempotency->run(
            scope: 'reviews.store:'.$input->productId,
            key: $idempotencyKey,
            fingerprint: RequestFingerprint::of($input->toArray()),
            work: fn (): Created => $this->create($input),
        );
    }

    private function create(ReviewInput $input): Created
    {
        if (DB::update(self::REGISTER_RATING, [$input->rating, $input->productId]) === 0) {
            throw ApiException::notFound();
        }

        $review = ProductReview::query()->create([
            'product_id' => $input->productId,
            'author_name' => $input->authorName,
            'rating' => $input->rating,
            'comment' => $input->comment,
        ]);

        return new Created(201, $review->id);
    }
}

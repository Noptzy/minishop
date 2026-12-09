<?php

namespace App\Actions\Reviews;

final readonly class ReviewInput
{
    public function __construct(
        public string $productId,
        public string $authorName,
        public int $rating,
        public ?string $comment,
    ) {}

    public function toArray(): array
    {
        return [
            'productId' => $this->productId,
            'authorName' => $this->authorName,
            'rating' => $this->rating,
            'comment' => $this->comment,
        ];
    }
}

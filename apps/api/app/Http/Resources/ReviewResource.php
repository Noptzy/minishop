<?php

namespace App\Http\Resources;

use Dedoc\Scramble\Attributes\SchemaName;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

#[SchemaName('Review')]
class ReviewResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'productId' => $this->product_id,
            'productName' => $this->whenLoaded('product', fn (): string => $this->product->name),
            'authorName' => $this->author_name,
            'rating' => (int) $this->rating,
            'comment' => $this->comment === null ? null : (string) $this->comment,
            'createdAt' => $this->created_at?->toIso8601String(),
        ];
    }
}

<?php

namespace App\Http\Resources;

use Dedoc\Scramble\Attributes\SchemaName;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

#[SchemaName('Product')]
class ProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $isAdminView = $request->routeIs('admin.*');

        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'price' => $this->price,
            'stock' => $this->stock,
            'soldCount' => $this->sold_count,
            'ratingAverage' => $this->ratingAverage(),
            'ratingCount' => $this->rating_count,
            'ratingBreakdown' => $this->when(
                array_key_exists('rating_breakdown', $this->getAttributes()),
                fn () => RatingBreakdownResource::collection($this->rating_breakdown),
            ),
            'imageUrls' => $this->imageUrls(),
            'category' => $this->whenLoaded('category', fn (): CategoryResource => CategoryResource::make($this->category)),
            'version' => $this->when($isAdminView, $this->version),
            'deletedAt' => $this->when($isAdminView, $this->deleted_at?->toIso8601String()),
            'createdAt' => $this->created_at?->toIso8601String(),
            'updatedAt' => $this->updated_at?->toIso8601String(),
        ];
    }
}

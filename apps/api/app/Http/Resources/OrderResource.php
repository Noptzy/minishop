<?php

namespace App\Http\Resources;

use Dedoc\Scramble\Attributes\SchemaName;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

#[SchemaName('Order')]
class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $isDetail = $this->relationLoaded('items');

        return [
            'id' => $this->id,
            'customerName' => $this->customer_name,
            'customerPhone' => $this->customer_phone,
            'customerAddress' => $this->when($isDetail, $this->customer_address),
            'total' => $this->total,
            'itemCount' => $this->whenCounted('items'),
            'items' => $this->whenLoaded('items', fn () => OrderItemResource::collection($this->items)),
            'firstItemName' => $this->whenHas('first_item_name', fn (): ?string => $this->first_item_name),
            'firstItemImageUrl' => $this->whenHas('first_item_image_url', fn (): ?string => $this->first_item_image_url),
            'createdAt' => $this->created_at?->toIso8601String(),
        ];
    }
}

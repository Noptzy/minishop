<?php

namespace App\Http\Resources;

use Dedoc\Scramble\Attributes\SchemaName;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

#[SchemaName('ProductImage')]
class ProductImageResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'url' => (string) $this->url,
            'width' => (int) $this->width,
            'height' => (int) $this->height,
            'bytes' => (int) $this->bytes,
        ];
    }
}

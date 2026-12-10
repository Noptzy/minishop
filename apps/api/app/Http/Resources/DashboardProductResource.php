<?php

namespace App\Http\Resources;

use Dedoc\Scramble\Attributes\SchemaName;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

#[SchemaName('DashboardProduct')]
class DashboardProductResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'productId' => (string) $this['productId'],
            'name' => (string) $this['name'],
            'categoryId' => (string) $this['categoryId'],
            'quantity' => (int) $this['quantity'],
            'revenue' => (int) $this['revenue'],
            'imageUrl' => $this['imageUrl'] === null ? null : (string) $this['imageUrl'],
        ];
    }
}

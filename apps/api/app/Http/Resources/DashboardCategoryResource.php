<?php

namespace App\Http\Resources;

use Dedoc\Scramble\Attributes\SchemaName;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

#[SchemaName('DashboardCategory')]
class DashboardCategoryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'categoryId' => (string) $this['categoryId'],
            'name' => (string) $this['name'],
            'quantity' => (int) $this['quantity'],
            'revenue' => (int) $this['revenue'],
        ];
    }
}

<?php

namespace App\Actions\Dashboard\Queries;

use App\Models\Product;

final class InventoryHealth
{
    public function snapshot(): array
    {
        $threshold = (int) config('minishop.limits.low_stock_threshold');

        $counts = Product::query()
            ->selectRaw('count(*) as active')
            ->selectRaw('count(*) filter (where stock = 0) as out_of_stock')
            ->selectRaw('count(*) filter (where stock > 0 and stock <= ?) as low_stock', [$threshold])
            ->first();

        $active = (int) $counts->active;
        $outOfStock = (int) $counts->out_of_stock;
        $lowStock = (int) $counts->low_stock;

        return [
            'activeProducts' => $active,
            'outOfStock' => $outOfStock,
            'lowStock' => $lowStock,
            'healthy' => $active - $outOfStock - $lowStock,
            'lowStockThreshold' => $threshold,
        ];
    }
}

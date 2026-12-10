<?php

namespace App\Actions\Dashboard\Queries;

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

final class CategorySales
{
    public function between(CarbonImmutable $from, CarbonImmutable $to): array
    {
        return DB::table('order_items')
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->join('products', 'products.id', '=', 'order_items.product_id')
            ->join('categories', 'categories.id', '=', 'products.category_id')
            ->whereBetween('orders.created_at', [$from->utc(), $to->utc()])
            ->groupBy('categories.id', 'categories.name')
            ->selectRaw('categories.id as category_id, categories.name as name, sum(order_items.quantity) as quantity, sum(order_items.subtotal) as revenue')
            ->orderByDesc('revenue')
            ->orderBy('categories.id')
            ->get()
            ->map(fn (object $row): array => [
                'categoryId' => $row->category_id,
                'name' => $row->name,
                'quantity' => (int) $row->quantity,
                'revenue' => (int) $row->revenue,
            ])
            ->all();
    }
}

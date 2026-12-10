<?php

namespace App\Actions\Dashboard\Queries;

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

final class TopProducts
{
    public function between(CarbonImmutable $from, CarbonImmutable $to, int $limit): array
    {
        return DB::table('order_items')
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->whereBetween('orders.created_at', [$from->utc(), $to->utc()])
            ->groupBy('order_items.product_id')
            ->selectRaw('order_items.product_id as product_id, max(order_items.product_name) as name, sum(order_items.quantity) as quantity, sum(order_items.subtotal) as revenue')
            ->orderByDesc('revenue')
            ->orderBy('product_id')
            ->limit($limit)
            ->get()
            ->map(fn (object $row): array => [
                'productId' => $row->product_id,
                'name' => $row->name,
                'quantity' => (int) $row->quantity,
                'revenue' => (int) $row->revenue,
            ])
            ->all();
    }
}

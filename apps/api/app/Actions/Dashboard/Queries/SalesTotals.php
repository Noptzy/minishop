<?php

namespace App\Actions\Dashboard\Queries;

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

final class SalesTotals
{
    public function between(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $orders = DB::table('orders')
            ->whereBetween('created_at', [$from->utc(), $to->utc()])
            ->selectRaw('count(*) as orders, coalesce(sum(total), 0) as revenue')
            ->first();

        $itemsSold = (int) DB::table('order_items')
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->whereBetween('orders.created_at', [$from->utc(), $to->utc()])
            ->sum('order_items.quantity');

        $orderCount = (int) $orders->orders;
        $revenue = (int) $orders->revenue;

        return [
            'orders' => $orderCount,
            'revenue' => $revenue,
            'itemsSold' => $itemsSold,
            'averageOrderValue' => $orderCount === 0 ? 0 : intdiv($revenue, $orderCount),
        ];
    }
}

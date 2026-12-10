<?php

namespace App\Actions\Products\Queries;

use App\Actions\Dashboard\DashboardPeriod;
use Carbon\CarbonImmutable;
use Illuminate\Database\Query\Builder;
use Illuminate\Support\Facades\DB;

final class ProductSales
{
    public function between(string $productId, CarbonImmutable $from, CarbonImmutable $to): array
    {
        $row = $this->lines($productId, $from, $to)
            ->selectRaw('count(distinct order_items.order_id) as orders, coalesce(sum(order_items.quantity), 0) as units, coalesce(sum(order_items.subtotal), 0) as revenue')
            ->first();

        return [
            'orders' => (int) $row->orders,
            'unitsSold' => (int) $row->units,
            'revenue' => (int) $row->revenue,
        ];
    }

    public function daily(string $productId, DashboardPeriod $period): array
    {
        $rows = $this->lines($productId, $period->from, $period->to)
            ->selectRaw(
                "to_char(orders.created_at at time zone ?, 'YYYY-MM-DD') as day, count(distinct order_items.order_id) as orders, coalesce(sum(order_items.quantity), 0) as units, coalesce(sum(order_items.subtotal), 0) as revenue",
                [(string) config('minishop.report_timezone')],
            )
            ->groupBy('day')
            ->get()
            ->keyBy('day');

        return array_map(
            fn (string $date): array => [
                'date' => $date,
                'orders' => (int) ($rows->get($date)->orders ?? 0),
                'unitsSold' => (int) ($rows->get($date)->units ?? 0),
                'revenue' => (int) ($rows->get($date)->revenue ?? 0),
            ],
            $period->dates(),
        );
    }

    private function lines(string $productId, CarbonImmutable $from, CarbonImmutable $to): Builder
    {
        return DB::table('order_items')
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->where('order_items.product_id', $productId)
            ->whereBetween('orders.created_at', [$from->utc(), $to->utc()]);
    }
}

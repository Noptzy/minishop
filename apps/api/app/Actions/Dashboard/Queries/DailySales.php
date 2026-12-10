<?php

namespace App\Actions\Dashboard\Queries;

use App\Actions\Dashboard\DashboardPeriod;
use Illuminate\Support\Facades\DB;

final class DailySales
{
    public function over(DashboardPeriod $period): array
    {
        $rows = DB::table('orders')
            ->whereBetween('created_at', [$period->from->utc(), $period->to->utc()])
            ->selectRaw(
                "to_char(created_at at time zone ?, 'YYYY-MM-DD') as day, count(*) as orders, coalesce(sum(total), 0) as revenue",
                [(string) config('minishop.report_timezone')],
            )
            ->groupBy('day')
            ->get()
            ->keyBy('day');

        return array_map(
            fn (string $date): array => [
                'date' => $date,
                'orders' => (int) ($rows->get($date)->orders ?? 0),
                'revenue' => (int) ($rows->get($date)->revenue ?? 0),
            ],
            $period->dates(),
        );
    }
}

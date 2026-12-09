<?php

namespace App\Actions\Dashboard\Queries;

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

final class OrderHeatmap
{
    public const WEEKDAYS = 7;

    public const SLOTS = 6;

    private const HOURS_PER_SLOT = 4;

    public function between(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $timezone = (string) config('minishop.report_timezone');

        $counts = DB::table('orders')
            ->whereBetween('created_at', [$from->utc(), $to->utc()])
            ->selectRaw('extract(isodow from created_at at time zone ?)::int as weekday', [$timezone])
            ->selectRaw('floor(extract(hour from created_at at time zone ?) / ?)::int as slot', [$timezone, self::HOURS_PER_SLOT])
            ->selectRaw('count(*) as orders')
            ->groupBy('weekday', 'slot')
            ->get()
            ->mapWithKeys(fn (object $row): array => [$row->weekday.'-'.$row->slot => (int) $row->orders]);

        $cells = [];

        for ($weekday = 1; $weekday <= self::WEEKDAYS; $weekday++) {
            for ($slot = 0; $slot < self::SLOTS; $slot++) {
                $cells[] = [
                    'weekday' => $weekday,
                    'slot' => $slot,
                    'orders' => $counts->get($weekday.'-'.$slot, 0),
                ];
            }
        }

        return $cells;
    }
}

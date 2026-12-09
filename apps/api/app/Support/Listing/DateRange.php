<?php

namespace App\Support\Listing;

use Illuminate\Support\Carbon;

final class DateRange
{
    private const PRESET_DAYS = ['1d' => 1, '7d' => 7, '30d' => 30, '365d' => 365];

    public static function resolve(string $range, ?string $from, ?string $to): ?array
    {
        if ($range === 'all') {
            return null;
        }

        if ($range === 'custom') {
            return [Carbon::parse((string) $from), Carbon::parse((string) $to)];
        }

        return [now()->subDays(self::PRESET_DAYS[$range]), now()];
    }
}

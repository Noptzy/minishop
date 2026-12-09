<?php

namespace Tests\Unit;

use App\Support\Listing\DateRange;
use Illuminate\Support\Carbon;
use Tests\TestCase;

final class DateRangeTest extends TestCase
{
    public function test_all_means_no_range(): void
    {
        $this->assertNull(DateRange::resolve('all', null, null));
    }

    public function test_presets_end_now_and_start_the_given_days_earlier(): void
    {
        $this->freezeTime();

        [$from, $to] = DateRange::resolve('7d', null, null);

        $this->assertTrue($to->equalTo(now()));
        $this->assertTrue($from->equalTo(now()->subDays(7)));
    }

    public function test_custom_uses_the_given_bounds(): void
    {
        [$from, $to] = DateRange::resolve('custom', '2026-01-01', '2026-01-31');

        $this->assertTrue($from->equalTo(Carbon::parse('2026-01-01')));
        $this->assertTrue($to->equalTo(Carbon::parse('2026-01-31')));
    }
}

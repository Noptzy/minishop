<?php

namespace App\Actions\Dashboard;

use Carbon\CarbonImmutable;
use Illuminate\Support\Carbon;

final readonly class DashboardPeriod
{
    public function __construct(
        public string $label,
        public int $days,
        public CarbonImmutable $from,
        public CarbonImmutable $to,
        public CarbonImmutable $previousFrom,
    ) {}

    public static function lastDays(string $label, int $days, ?Carbon $now = null): self
    {
        $timezone = (string) config('minishop.report_timezone');
        $today = CarbonImmutable::instance($now ?? now())->setTimezone($timezone)->startOfDay();
        $from = $today->subDays($days - 1);

        return new self($label, $days, $from, $today->endOfDay(), $from->subDays($days));
    }

    public function previous(): self
    {
        return new self(
            $this->label,
            $this->days,
            $this->previousFrom,
            $this->from->subDay()->endOfDay(),
            $this->previousFrom->subDays($this->days),
        );
    }

    public function dates(): array
    {
        return array_map(
            fn (int $offset): string => $this->from->addDays($offset)->toDateString(),
            range(0, $this->days - 1),
        );
    }
}

<?php

namespace App\Http\Requests\Concerns;

use App\Actions\Dashboard\DashboardPeriod;
use Illuminate\Validation\Rule;

trait ReportRange
{
    private const REPORT_RANGES = ['7d' => 7, '30d' => 30, '90d' => 90];

    private const DEFAULT_REPORT_RANGE = '30d';

    public function rules(): array
    {
        return ['range' => ['sometimes', 'string', Rule::in(array_keys(self::REPORT_RANGES))]];
    }

    public function period(): DashboardPeriod
    {
        $range = (string) ($this->validated('range') ?? self::DEFAULT_REPORT_RANGE);

        return DashboardPeriod::lastDays($range, self::REPORT_RANGES[$range]);
    }
}

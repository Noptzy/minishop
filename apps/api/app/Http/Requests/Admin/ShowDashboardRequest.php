<?php

namespace App\Http\Requests\Admin;

use App\Actions\Dashboard\DashboardPeriod;
use App\Http\Requests\ApiFormRequest;
use Illuminate\Validation\Rule;

final class ShowDashboardRequest extends ApiFormRequest
{
    private const RANGES = ['7d' => 7, '30d' => 30, '90d' => 90];

    private const DEFAULT_RANGE = '30d';

    public function rules(): array
    {
        return ['range' => ['sometimes', 'string', Rule::in(array_keys(self::RANGES))]];
    }

    public function period(): DashboardPeriod
    {
        $range = (string) ($this->validated('range') ?? self::DEFAULT_RANGE);

        return DashboardPeriod::lastDays($range, self::RANGES[$range]);
    }
}

<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\ApiFormRequest;
use App\Http\Requests\Concerns\ReportRange;

final class ShowDashboardRequest extends ApiFormRequest
{
    use ReportRange;
}

<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\ApiFormRequest;
use App\Http\Requests\Concerns\ReportRange;

final class ShowProductInsightsRequest extends ApiFormRequest
{
    use ReportRange;
}

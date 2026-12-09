<?php

namespace App\Http\Controllers\Api\V1\Admin\Dashboard;

use App\Actions\Dashboard\GetDashboardSummary;
use App\Http\Requests\Admin\ShowDashboardRequest;
use App\Http\Resources\DashboardResource;

final class ShowDashboardController
{
    public function __invoke(ShowDashboardRequest $request, GetDashboardSummary $getDashboardSummary): DashboardResource
    {
        return DashboardResource::make($getDashboardSummary->execute($request->period()));
    }
}

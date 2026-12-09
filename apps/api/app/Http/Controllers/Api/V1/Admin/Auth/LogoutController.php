<?php

namespace App\Http\Controllers\Api\V1\Admin\Auth;

use App\Actions\Auth\AdminLogout;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

final class LogoutController
{
    public function __invoke(Request $request, AdminLogout $adminLogout): Response
    {
        $adminLogout->execute($request->user());

        return response()->noContent();
    }
}

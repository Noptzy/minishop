<?php

namespace App\Http\Controllers\Api\V1\Admin\Auth;

use App\Actions\Auth\AdminLogin;
use App\Http\Requests\Admin\AdminLoginRequest;
use Dedoc\Scramble\Attributes\Response;
use Illuminate\Http\JsonResponse;

final class LoginController
{
    #[Response(200, 'A bearer token that is valid until expiresAt.', type: 'array{data: array{token: string, expiresAt: string}}')]
    public function __invoke(AdminLoginRequest $request, AdminLogin $adminLogin): JsonResponse
    {
        $session = $adminLogin->execute($request->validated('email'), $request->validated('password'));

        return response()
            ->json(['data' => [
                'token' => $session['token'],
                'expiresAt' => $session['expiresAt']->toIso8601String(),
            ]])
            ->header('Cache-Control', 'no-store');
    }
}

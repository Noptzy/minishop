<?php

namespace App\Http\Controllers\Api\V1\Admin\Auth;

use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Container\Attributes\CurrentUser;

final class MeController
{
    public function __invoke(#[CurrentUser('sanctum')] User $admin): UserResource
    {
        return UserResource::make($admin);
    }
}

<?php

namespace App\Actions\Auth;

use App\Models\User;

final class AdminLogout
{
    public function execute(User $admin): void
    {
        $admin->currentAccessToken()->delete();
    }
}

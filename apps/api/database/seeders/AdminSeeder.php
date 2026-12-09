<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use InvalidArgumentException;

class AdminSeeder extends Seeder
{
    private const DEFAULT_NAME = 'Admin MiniShop';

    public function run(): void
    {
        $email = Str::lower((string) config('minishop.admin.email'));
        $password = (string) config('minishop.admin.password');
        $minimumLength = (int) config('minishop.admin.password_min_length');

        if (mb_strlen($password) < $minimumLength) {
            throw new InvalidArgumentException("ADMIN_PASSWORD must have at least {$minimumLength} characters");
        }

        $admin = User::query()->where('email', $email)->first()
            ?? User::query()->oldest('id')->first()
            ?? new User(['name' => self::DEFAULT_NAME]);

        if ($admin->exists && $admin->email === $email && Hash::check($password, $admin->password)) {
            return;
        }

        $admin->fill(['email' => $email, 'password' => $password])->save();
        $admin->tokens()->delete();
    }
}

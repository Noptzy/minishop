<?php

namespace App\Actions\Auth;

use App\Exceptions\ApiException;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

final class AdminLogin
{
    private static ?string $unknownUserHash = null;

    public function execute(string $email, string $password): array
    {
        $user = User::query()->where('email', Str::lower($email))->first();

        $passwordMatches = Hash::check($password, $user?->password ?? $this->unknownUserHash());

        if ($user === null || ! $passwordMatches) {
            throw ApiException::unauthorized();
        }

        $user->tokens()->delete();

        $expiresAt = now()->addMinutes((int) config('minishop.token_ttl_minutes'));

        return [
            'token' => $user->createToken('admin', ['*'], $expiresAt)->plainTextToken,
            'expiresAt' => $expiresAt,
        ];
    }

    private function unknownUserHash(): string
    {
        return self::$unknownUserHash ??= Hash::make(Str::random(32));
    }
}

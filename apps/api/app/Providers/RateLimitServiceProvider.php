<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class RateLimitServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        RateLimiter::for('api', fn (Request $request): Limit => Limit::perMinute(
            (int) config('minishop.api_requests_per_minute'),
        )->by((string) $request->ip()));

        RateLimiter::for('reviews', fn (Request $request): Limit => Limit::perMinute(
            (int) config('minishop.reviews_per_minute'),
        )->by((string) $request->ip()));

        RateLimiter::for('uploads', fn (Request $request): Limit => Limit::perMinute(
            (int) config('minishop.uploads_per_minute'),
        )->by((string) ($request->user()?->getAuthIdentifier() ?? $request->ip())));

        RateLimiter::for('admin-login', fn (Request $request): Limit => Limit::perMinute(
            (int) config('minishop.login_attempts_per_minute'),
        )->by(Str::lower((string) $request->input('email')).'|'.$request->ip()));
    }
}

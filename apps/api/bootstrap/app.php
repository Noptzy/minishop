<?php

use App\Exceptions\ApiException;
use App\Http\Errors\ProblemRenderer;
use App\Http\Middleware\AssignRequestId;
use App\Http\Middleware\RejectOversizedBody;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        then: function (): void {
            Route::get('/ready', function (): JsonResponse {
                DB::selectOne('SELECT 1');

                return response()->json(['status' => 'ready']);
            })->name('ready');
        },
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->prepend([AssignRequestId::class, RejectOversizedBody::class]);
        $middleware->redirectGuestsTo(fn (Request $request): ?string => null);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->dontReport(ApiException::class);
        $exceptions->shouldRenderJsonWhen(fn (Request $request): bool => true);
        $exceptions->render(
            fn (Throwable $exception, Request $request) => app(ProblemRenderer::class)->render($exception, $request),
        );
    })->create();

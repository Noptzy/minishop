<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

final class AssignRequestId
{
    private const HEADER = 'X-Request-Id';

    private const ACCEPTED_FORMAT = '/^[A-Za-z0-9._-]{8,64}$/';

    public function handle(Request $request, Closure $next): Response
    {
        $incoming = (string) $request->header(self::HEADER);
        $requestId = preg_match(self::ACCEPTED_FORMAT, $incoming) === 1 ? $incoming : (string) Str::ulid();

        $request->attributes->set('requestId', $requestId);
        Log::shareContext(['requestId' => $requestId]);

        $response = $next($request);
        $response->headers->set(self::HEADER, $requestId);

        return $response;
    }
}

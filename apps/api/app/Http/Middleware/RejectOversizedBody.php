<?php

namespace App\Http\Middleware;

use App\Exceptions\ApiException;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

final class RejectOversizedBody
{
    public function handle(Request $request, Closure $next): Response
    {
        $limit = (int) config('minishop.limits.request_body_bytes');

        if ((int) $request->header('Content-Length', 0) > $limit || strlen($request->getContent()) > $limit) {
            throw ApiException::badRequest();
        }

        return $next($request);
    }
}

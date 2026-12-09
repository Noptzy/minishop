<?php

namespace App\Http\Middleware;

use App\Exceptions\ApiException;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

final class RequireIdempotencyKey
{
    public const HEADER = 'Idempotency-Key';

    public const ATTRIBUTE = 'idempotencyKey';

    private const ACCEPTED_FORMAT = '/^[A-Za-z0-9._:-]{8,128}$/';

    public function handle(Request $request, Closure $next): Response
    {
        $key = (string) $request->header(self::HEADER);

        if ($key === '') {
            throw $this->rejection('REQUIRED');
        }

        if (preg_match(self::ACCEPTED_FORMAT, $key) !== 1) {
            throw $this->rejection('INVALID');
        }

        $request->attributes->set(self::ATTRIBUTE, $key);

        return $next($request);
    }

    private function rejection(string $code): ApiException
    {
        return ApiException::validation([['location' => 'header.'.self::HEADER, 'code' => $code]]);
    }
}

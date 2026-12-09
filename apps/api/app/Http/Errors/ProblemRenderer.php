<?php

namespace App\Http\Errors;

use App\Enums\ErrorCode;
use App\Exceptions\ApiException;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Database\QueryException;
use Illuminate\Http\Exceptions\ThrottleRequestsException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use PDOException;
use Symfony\Component\HttpFoundation\Exception\RequestExceptionInterface;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Throwable;

final class ProblemRenderer
{
    private const RETRY_AFTER_SECONDS = '1';

    private const UNIQUE_VIOLATION = '23505';

    private const CONSTRAINT_STATES = ['23514', '23503'];

    private const UNAVAILABLE_STATES = ['40001', '40P01', '55P03', '57014', '57P01', '57P02', '57P03', '53300'];

    private const CONNECTION_EXCEPTION_CLASS = '08';

    public function __construct(private readonly ValidationErrorMapper $validationErrors) {}

    public function render(Throwable $exception, Request $request): JsonResponse
    {
        [$code, $errors, $headers] = $this->resolve($exception, $request);

        $body = [
            'status' => $code->status(),
            'title' => Response::$statusTexts[$code->status()],
            'code' => $code->value,
            'requestId' => $request->attributes->get('requestId'),
        ];

        if ($errors !== []) {
            $body['errors'] = $errors;
        }

        return response()->json($body, $code->status(), $headers + ['Content-Type' => 'application/problem+json']);
    }

    private function resolve(Throwable $exception, Request $request): array
    {
        return match (true) {
            $exception instanceof ApiException => [$exception->errorCode, $exception->errors, $exception->headers],
            $exception instanceof ValidationException => [ErrorCode::ValidationFailed, $this->validationErrors->map($exception, $request), []],
            $exception instanceof AuthenticationException => [ErrorCode::Unauthorized, [], []],
            $exception instanceof AuthorizationException,
            $exception instanceof AccessDeniedHttpException => [ErrorCode::Forbidden, [], []],
            $exception instanceof ModelNotFoundException,
            $exception instanceof NotFoundHttpException => [ErrorCode::NotFound, [], []],
            $exception instanceof ThrottleRequestsException => [ErrorCode::TooManyRequests, [], $this->retryAfter($exception)],
            $exception instanceof QueryException => $this->fromDatabase($exception),
            $exception instanceof PDOException => [ErrorCode::Unavailable, [], $this->retryHeader()],
            $exception instanceof RequestExceptionInterface => [ErrorCode::BadRequest, [], []],
            $exception instanceof HttpExceptionInterface => $this->fromHttp($exception),
            default => [ErrorCode::InternalError, [], []],
        };
    }

    private function fromHttp(HttpExceptionInterface $exception): array
    {
        $status = $exception->getStatusCode();

        return match (true) {
            $status === 401 => [ErrorCode::Unauthorized, [], []],
            $status === 403 => [ErrorCode::Forbidden, [], []],
            $status === 404 => [ErrorCode::NotFound, [], []],
            $status === 429 => [ErrorCode::TooManyRequests, [], $this->retryAfter($exception)],
            $status === 503 => [ErrorCode::Unavailable, [], $this->retryHeader()],
            $status >= 500 => [ErrorCode::InternalError, [], []],
            default => [ErrorCode::BadRequest, [], []],
        };
    }

    private function fromDatabase(QueryException $exception): array
    {
        $state = $this->sqlState($exception);

        return match (true) {
            $state === self::UNIQUE_VIOLATION => [ErrorCode::Conflict, [['location' => 'body', 'code' => 'ALREADY_EXISTS']], []],
            in_array($state, self::CONSTRAINT_STATES, true) => [ErrorCode::Conflict, [['location' => 'body', 'code' => 'CONSTRAINT_VIOLATION']], []],
            $this->isTransient($exception, $state) => [ErrorCode::Unavailable, [], $this->retryHeader()],
            default => [ErrorCode::InternalError, [], []],
        };
    }

    private function isTransient(QueryException $exception, string $state): bool
    {
        return in_array($state, self::UNAVAILABLE_STATES, true)
            || str_starts_with($state, self::CONNECTION_EXCEPTION_CLASS)
            || $this->neverReachedTheServer($exception);
    }

    private function neverReachedTheServer(QueryException $exception): bool
    {
        $previous = $exception->getPrevious();

        return $previous instanceof PDOException && ($previous->errorInfo[0] ?? null) === null;
    }

    private function sqlState(QueryException $exception): string
    {
        $previous = $exception->getPrevious();
        $state = $previous instanceof PDOException ? ($previous->errorInfo[0] ?? null) : null;

        return (string) ($state ?? $exception->getCode());
    }

    private function retryAfter(HttpExceptionInterface $exception): array
    {
        $retryAfter = $exception->getHeaders()['Retry-After'] ?? null;

        return $retryAfter === null ? [] : ['Retry-After' => (string) $retryAfter];
    }

    private function retryHeader(): array
    {
        return ['Retry-After' => self::RETRY_AFTER_SECONDS];
    }
}

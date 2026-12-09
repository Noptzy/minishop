<?php

namespace App\Exceptions;

use App\Enums\ErrorCode;
use RuntimeException;

final class ApiException extends RuntimeException
{
    public function __construct(
        public readonly ErrorCode $errorCode,
        public readonly array $errors = [],
        public readonly array $headers = [],
    ) {
        parent::__construct($errorCode->value);
    }

    public static function notFound(): self
    {
        return new self(ErrorCode::NotFound);
    }

    public static function unauthorized(): self
    {
        return new self(ErrorCode::Unauthorized);
    }

    public static function badRequest(): self
    {
        return new self(ErrorCode::BadRequest);
    }

    public static function validation(array $errors): self
    {
        return new self(ErrorCode::ValidationFailed, $errors);
    }

    public static function conflict(array $errors): self
    {
        return new self(ErrorCode::Conflict, $errors);
    }

    public static function unavailable(int $retryAfterSeconds): self
    {
        return new self(ErrorCode::Unavailable, headers: ['Retry-After' => (string) $retryAfterSeconds]);
    }
}

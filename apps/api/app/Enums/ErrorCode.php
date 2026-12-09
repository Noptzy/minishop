<?php

namespace App\Enums;

enum ErrorCode: string
{
    case Unauthorized = 'UNAUTHORIZED';
    case Forbidden = 'FORBIDDEN';
    case NotFound = 'NOT_FOUND';
    case BadRequest = 'BAD_REQUEST';
    case ValidationFailed = 'VALIDATION_FAILED';
    case Conflict = 'CONFLICT';
    case TooManyRequests = 'TOO_MANY_REQUESTS';
    case Unavailable = 'UNAVAILABLE';
    case InternalError = 'INTERNAL_ERROR';

    public function status(): int
    {
        return match ($this) {
            self::Unauthorized => 401,
            self::Forbidden => 403,
            self::NotFound => 404,
            self::BadRequest => 400,
            self::ValidationFailed => 422,
            self::Conflict => 409,
            self::TooManyRequests => 429,
            self::Unavailable => 503,
            self::InternalError => 500,
        };
    }
}

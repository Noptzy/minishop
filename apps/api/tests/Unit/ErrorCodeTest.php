<?php

namespace Tests\Unit;

use App\Enums\ErrorCode;
use PHPUnit\Framework\TestCase;

final class ErrorCodeTest extends TestCase
{
    public function test_every_code_maps_to_exactly_one_status(): void
    {
        $statuses = [];

        foreach (ErrorCode::cases() as $code) {
            $statuses[$code->value] = $code->status();
        }

        $this->assertSame([
            'UNAUTHORIZED' => 401,
            'FORBIDDEN' => 403,
            'NOT_FOUND' => 404,
            'BAD_REQUEST' => 400,
            'VALIDATION_FAILED' => 422,
            'CONFLICT' => 409,
            'TOO_MANY_REQUESTS' => 429,
            'UNAVAILABLE' => 503,
            'INTERNAL_ERROR' => 500,
        ], $statuses);
    }
}

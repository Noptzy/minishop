<?php

namespace App\Support\Idempotency;

final readonly class Created
{
    public function __construct(
        public int $status,
        public string $resourceId,
    ) {}
}

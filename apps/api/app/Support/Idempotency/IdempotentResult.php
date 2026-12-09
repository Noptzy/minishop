<?php

namespace App\Support\Idempotency;

final readonly class IdempotentResult
{
    public function __construct(
        public int $status,
        public string $resourceId,
        public bool $replayed,
    ) {}
}

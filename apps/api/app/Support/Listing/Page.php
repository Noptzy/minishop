<?php

namespace App\Support\Listing;

use Illuminate\Support\Collection;

final readonly class Page
{
    public function __construct(
        public Collection $items,
        public int $page,
        public int $pageSize,
        public int $totalPages,
        public bool $isTotalExact,
        public bool $hasNext,
    ) {}
}

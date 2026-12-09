<?php

namespace App\Support\Listing;

final readonly class ListQuery
{
    public function __construct(
        public int $page,
        public int $pageSize,
        public string $sortColumn,
        public string $direction,
        public ?string $search,
        public ?array $range,
    ) {}

    public function offset(): int
    {
        return ($this->page - 1) * $this->pageSize;
    }
}

<?php

namespace App\Support\Listing;

final readonly class ProductFilters
{
    public function __construct(
        public ?int $minPrice = null,
        public ?int $maxPrice = null,
        public ?int $minRating = null,
        public bool $inStock = false,
    ) {}
}

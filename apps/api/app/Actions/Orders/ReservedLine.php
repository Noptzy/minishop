<?php

namespace App\Actions\Orders;

final readonly class ReservedLine
{
    public function __construct(
        public string $productId,
        public string $name,
        public int $unitPrice,
        public int $quantity,
    ) {}

    public function subtotal(): int
    {
        return $this->unitPrice * $this->quantity;
    }
}

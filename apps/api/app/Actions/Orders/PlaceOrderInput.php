<?php

namespace App\Actions\Orders;

final readonly class PlaceOrderInput
{
    public function __construct(
        public string $customerName,
        public string $customerPhone,
        public string $customerAddress,
        public array $items,
    ) {}

    public function mergedItems(): array
    {
        $merged = [];

        foreach ($this->items as $index => $item) {
            $productId = $item['productId'];

            $merged[$productId] = [
                'quantity' => ($merged[$productId]['quantity'] ?? 0) + $item['quantity'],
                'index' => $merged[$productId]['index'] ?? $index,
            ];
        }

        return $merged;
    }

    public function toArray(): array
    {
        return [
            'customerName' => $this->customerName,
            'customerPhone' => $this->customerPhone,
            'customerAddress' => $this->customerAddress,
            'items' => $this->items,
        ];
    }
}

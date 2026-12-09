<?php

namespace App\Actions\Orders;

use App\Models\Order;
use App\Support\Idempotency\Created;
use App\Support\Idempotency\IdempotentExecutor;
use App\Support\Idempotency\IdempotentResult;
use App\Support\Idempotency\RequestFingerprint;

final class PlaceOrder
{
    public function __construct(
        private readonly IdempotentExecutor $idempotency,
        private readonly ReserveStock $reserveStock,
    ) {}

    public function execute(PlaceOrderInput $input, string $idempotencyKey): IdempotentResult
    {
        return $this->idempotency->run(
            scope: 'orders.store:guest',
            key: $idempotencyKey,
            fingerprint: RequestFingerprint::of($input->toArray()),
            work: fn (): Created => $this->create($input),
        );
    }

    private function create(PlaceOrderInput $input): Created
    {
        $lines = $this->reserveStock->execute($input->mergedItems());

        $order = Order::query()->create([
            'customer_name' => $input->customerName,
            'customer_phone' => $input->customerPhone,
            'customer_address' => $input->customerAddress,
            'total' => array_sum(array_map(fn (ReservedLine $line): int => $line->subtotal(), $lines)),
        ]);

        $order->items()->createMany(array_map(fn (ReservedLine $line): array => [
            'product_id' => $line->productId,
            'product_name' => $line->name,
            'unit_price' => $line->unitPrice,
            'quantity' => $line->quantity,
            'subtotal' => $line->subtotal(),
        ], $lines));

        return new Created(201, $order->id);
    }
}

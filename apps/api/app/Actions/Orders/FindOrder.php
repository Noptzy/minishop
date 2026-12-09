<?php

namespace App\Actions\Orders;

use App\Exceptions\ApiException;
use App\Models\Order;

final class FindOrder
{
    public function execute(string $id): Order
    {
        return Order::query()
            ->with(['items' => fn ($items) => $items->orderBy('product_name')->orderBy('id')])
            ->find($id) ?? throw ApiException::notFound();
    }
}

<?php

namespace App\Http\Controllers\Api\V1\Orders;

use App\Actions\Orders\FindOrder;
use App\Http\Resources\OrderResource;

final class ShowOrderController
{
    public function __invoke(string $order, FindOrder $findOrder): OrderResource
    {
        return OrderResource::make($findOrder->execute($order));
    }
}

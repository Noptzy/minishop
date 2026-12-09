<?php

namespace App\Http\Controllers\Api\V1\Orders;

use App\Actions\Orders\FindOrder;
use App\Actions\Orders\PlaceOrder;
use App\Http\Middleware\RequireIdempotencyKey;
use App\Http\Requests\Orders\PlaceOrderRequest;
use App\Http\Resources\OrderResource;
use App\Http\Responses\IdempotentResponse;
use Dedoc\Scramble\Attributes\HeaderParameter;
use Dedoc\Scramble\Attributes\IgnoreResponse;
use Dedoc\Scramble\Attributes\Response;
use Illuminate\Http\JsonResponse;

final class PlaceOrderController
{
    #[HeaderParameter(RequireIdempotencyKey::HEADER, 'Unique key for this checkout attempt. Send the same key when retrying.', required: true, type: 'string')]
    #[IgnoreResponse(200)]
    #[Response(201, 'The created order. A repeated key returns the same order with the Idempotent-Replayed header.', type: 'array{data: OrderResource}')]
    public function __invoke(PlaceOrderRequest $request, PlaceOrder $placeOrder, FindOrder $findOrder): JsonResponse
    {
        $result = $placeOrder->execute($request->toInput(), $request->attributes->getString(RequireIdempotencyKey::ATTRIBUTE));

        return IdempotentResponse::make(OrderResource::make($findOrder->execute($result->resourceId)), $result);
    }
}

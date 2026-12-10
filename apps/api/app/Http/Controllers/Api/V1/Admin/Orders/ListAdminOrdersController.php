<?php

namespace App\Http\Controllers\Api\V1\Admin\Orders;

use App\Actions\Orders\ListOrders;
use App\Http\Requests\Orders\ListOrdersRequest;
use App\Http\Resources\OrderResource;
use App\Http\Responses\PageResponse;
use Dedoc\Scramble\Attributes\Response;
use Illuminate\Http\JsonResponse;

final class ListAdminOrdersController
{
    #[Response(200, type: 'array{data: list<OrderResource>, meta: '.PageResponse::META_SHAPE.'}')]
    public function __invoke(ListOrdersRequest $request, ListOrders $listOrders): JsonResponse
    {
        return PageResponse::make(
            $listOrders->execute($request->listQuery(), $request->validated('productId')),
            OrderResource::class,
            $request,
        );
    }
}

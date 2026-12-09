<?php

namespace App\Http\Responses;

use App\Support\Idempotency\IdempotentResult;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\JsonResource;

final class IdempotentResponse
{
    public static function make(JsonResource $resource, IdempotentResult $result): JsonResponse
    {
        $response = $resource->response()->setStatusCode($result->status);

        if ($result->replayed) {
            $response->header('Idempotent-Replayed', 'true');
        }

        return $response;
    }
}

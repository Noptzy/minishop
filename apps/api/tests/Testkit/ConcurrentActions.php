<?php

namespace Tests\Testkit;

use App\Actions\Orders\PlaceOrder;
use App\Actions\Orders\PlaceOrderInput;
use App\Actions\Products\AdjustProductStock;
use App\Actions\Reviews\CreateReview;
use App\Actions\Reviews\ReviewInput;
use App\Exceptions\ApiException;
use App\Models\User;

final class ConcurrentActions
{
    public static function checkout(array $items, string $key): array
    {
        try {
            $result = app(PlaceOrder::class)->execute(
                new PlaceOrderInput('Budi Santoso', '081234567890', 'Jl. Merdeka No. 1', $items),
                $key,
            );

            return [
                'outcome' => $result->replayed ? 'replayed' : 'created',
                'resourceId' => $result->resourceId,
                'errors' => [],
            ];
        } catch (ApiException $exception) {
            return ['outcome' => $exception->errorCode->value, 'resourceId' => null, 'errors' => $exception->errors];
        }
    }

    public static function review(string $productId, int $rating, string $key): array
    {
        try {
            $result = app(CreateReview::class)->execute(new ReviewInput($productId, 'Pembeli', $rating, null), $key);

            return ['outcome' => $result->replayed ? 'replayed' : 'created'];
        } catch (ApiException $exception) {
            return ['outcome' => $exception->errorCode->value];
        }
    }

    public static function adjustStock(string $adminId, string $productId, int $delta): array
    {
        try {
            app(AdjustProductStock::class)->execute(User::query()->findOrFail($adminId), $productId, $delta, null);

            return ['outcome' => 'adjusted'];
        } catch (ApiException $exception) {
            return ['outcome' => $exception->errorCode->value];
        }
    }
}

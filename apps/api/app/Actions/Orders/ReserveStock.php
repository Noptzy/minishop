<?php

namespace App\Actions\Orders;

use App\Exceptions\ApiException;
use App\Models\Product;
use Illuminate\Support\Facades\DB;

final class ReserveStock
{
    private const DECREMENT_STATEMENT = 'UPDATE products SET stock = stock - ?, sold_count = sold_count + ?, updated_at = ? '
        .'WHERE id = ? AND deleted_at IS NULL AND stock >= ? RETURNING name, price';

    public function execute(array $items): array
    {
        ksort($items);

        $lines = [];
        $failures = [];

        foreach ($items as $productId => $item) {
            $row = DB::selectOne(self::DECREMENT_STATEMENT, [
                $item['quantity'],
                $item['quantity'],
                now(),
                (string) $productId,
                $item['quantity'],
            ]);

            if ($row === null) {
                $failures[] = $this->failure((string) $productId, $item['index']);

                continue;
            }

            $lines[] = new ReservedLine((string) $productId, $row->name, (int) $row->price, $item['quantity']);
        }

        if ($failures !== []) {
            throw ApiException::validation($failures);
        }

        return $lines;
    }

    private function failure(string $productId, int $index): array
    {
        if (Product::query()->whereKey($productId)->exists()) {
            return ['location' => "body.items.{$index}.quantity", 'code' => 'INSUFFICIENT_STOCK'];
        }

        return ['location' => "body.items.{$index}.productId", 'code' => 'PRODUCT_UNAVAILABLE'];
    }
}

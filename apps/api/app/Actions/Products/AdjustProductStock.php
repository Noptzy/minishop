<?php

namespace App\Actions\Products;

use App\Exceptions\ApiException;
use App\Models\Product;
use App\Models\User;
use App\Support\Audit\AuditLogger;
use Illuminate\Support\Facades\DB;

final class AdjustProductStock
{
    private const TRANSACTION_ATTEMPTS = 3;

    private const ADJUST_STATEMENT = 'UPDATE products SET stock = stock + ?, updated_at = ? '
        .'WHERE id = ? AND deleted_at IS NULL AND stock + ? >= 0 RETURNING stock';

    public function __construct(private readonly AuditLogger $audit) {}

    public function execute(User $actor, string $id, int $delta, ?string $reason): void
    {
        DB::transaction(function () use ($actor, $id, $delta, $reason): void {
            $row = DB::selectOne(self::ADJUST_STATEMENT, [$delta, now(), $id, $delta]);

            if ($row === null) {
                throw $this->failure($id);
            }

            $stock = (int) $row->stock;

            $this->audit->record(
                $actor,
                'product',
                $id,
                'stock_adjusted',
                ['stock' => $stock - $delta],
                ['stock' => $stock, 'delta' => $delta, 'reason' => $reason],
            );
        }, self::TRANSACTION_ATTEMPTS);
    }

    private function failure(string $id): ApiException
    {
        if (Product::query()->whereKey($id)->exists()) {
            return ApiException::validation([['location' => 'body.delta', 'code' => 'INSUFFICIENT_STOCK']]);
        }

        return ApiException::notFound();
    }
}

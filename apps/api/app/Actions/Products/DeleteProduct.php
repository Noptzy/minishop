<?php

namespace App\Actions\Products;

use App\Exceptions\ApiException;
use App\Models\Product;
use App\Models\User;
use App\Support\Audit\AuditLogger;
use Illuminate\Support\Facades\DB;

final class DeleteProduct
{
    private const TRANSACTION_ATTEMPTS = 3;

    public function __construct(private readonly AuditLogger $audit) {}

    public function execute(User $actor, string $id): void
    {
        DB::transaction(function () use ($actor, $id): void {
            $product = Product::query()->lockForUpdate()->find($id) ?? throw ApiException::notFound();

            $before = $product->auditSnapshot(withStock: true);

            $product->version = $product->version + 1;
            $product->save();
            $product->delete();

            $this->audit->record($actor, 'product', $product->id, 'deleted', $before, null);
        }, self::TRANSACTION_ATTEMPTS);
    }
}

<?php

namespace App\Actions\Products;

use App\Exceptions\ApiException;
use App\Models\Product;
use App\Models\User;
use App\Support\Audit\AuditLogger;
use Illuminate\Support\Facades\DB;

final class RestoreProduct
{
    private const TRANSACTION_ATTEMPTS = 3;

    public function __construct(private readonly AuditLogger $audit) {}

    public function execute(User $actor, string $id): void
    {
        DB::transaction(function () use ($actor, $id): void {
            $product = Product::onlyTrashed()->lockForUpdate()->find($id) ?? throw ApiException::notFound();

            $product->version = $product->version + 1;
            $product->restore();

            $this->audit->record($actor, 'product', $product->id, 'restored', null, $product->auditSnapshot(withStock: true));
        }, self::TRANSACTION_ATTEMPTS);
    }
}

<?php

namespace App\Actions\Products;

use App\Exceptions\ApiException;
use App\Models\Product;
use App\Models\User;
use App\Support\Audit\AuditLogger;
use Illuminate\Support\Facades\DB;

final class UpdateProduct
{
    private const TRANSACTION_ATTEMPTS = 3;

    public function __construct(
        private readonly AuditLogger $audit,
        private readonly SyncProductImages $images,
    ) {}

    public function execute(User $actor, string $id, array $attributes, array $imageUrls, int $expectedVersion): void
    {
        DB::transaction(function () use ($actor, $id, $attributes, $imageUrls, $expectedVersion): void {
            $product = Product::query()->lockForUpdate()->find($id) ?? throw ApiException::notFound();

            if ($product->version !== $expectedVersion) {
                throw ApiException::conflict([['location' => 'body.version', 'code' => 'VERSION_MISMATCH']]);
            }

            $before = $product->auditSnapshot();

            $product->fill($attributes);
            $product->version = $expectedVersion + 1;
            $product->save();
            $this->images->execute($product, $imageUrls);

            $this->audit->record($actor, 'product', $product->id, 'updated', $before, $product->auditSnapshot());
        }, self::TRANSACTION_ATTEMPTS);
    }
}

<?php

namespace App\Actions\Products;

use App\Models\Product;
use App\Models\User;
use App\Support\Audit\AuditLogger;
use App\Support\Idempotency\Created;
use App\Support\Idempotency\IdempotentExecutor;
use App\Support\Idempotency\IdempotentResult;
use App\Support\Idempotency\RequestFingerprint;

final class CreateProduct
{
    public function __construct(
        private readonly IdempotentExecutor $idempotency,
        private readonly AuditLogger $audit,
        private readonly SyncProductImages $images,
    ) {}

    public function execute(User $actor, array $attributes, array $imageUrls, string $idempotencyKey): IdempotentResult
    {
        return $this->idempotency->run(
            scope: 'admin.products.store:'.$actor->id,
            key: $idempotencyKey,
            fingerprint: RequestFingerprint::of($attributes + ['imageUrls' => $imageUrls]),
            work: function () use ($actor, $attributes, $imageUrls): Created {
                $product = Product::query()->create($attributes + ['version' => 1]);
                $this->images->execute($product, $imageUrls);

                $this->audit->record($actor, 'product', $product->id, 'created', null, $product->auditSnapshot(withStock: true));

                return new Created(201, $product->id);
            },
        );
    }
}

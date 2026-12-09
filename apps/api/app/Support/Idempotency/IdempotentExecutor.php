<?php

namespace App\Support\Idempotency;

use App\Exceptions\ApiException;
use App\Models\IdempotencyKey;
use Closure;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final class IdempotentExecutor
{
    private const TRANSACTION_ATTEMPTS = 3;

    private const RETRY_AFTER_SECONDS = 1;

    public function run(string $scope, string $key, string $fingerprint, Closure $work): IdempotentResult
    {
        return DB::transaction(function () use ($scope, $key, $fingerprint, $work): IdempotentResult {
            IdempotencyKey::query()->where('expires_at', '<', now())->delete();

            $id = (string) Str::ulid();

            $claimed = DB::table('idempotency_keys')->insertOrIgnore([
                'id' => $id,
                'scope' => $scope,
                'key' => $key,
                'request_hash' => $fingerprint,
                'expires_at' => now()->addMinutes((int) config('minishop.idempotency_ttl_minutes')),
                'created_at' => now(),
            ]);

            if ($claimed === 0) {
                return $this->replay($scope, $key, $fingerprint);
            }

            $created = $work();

            IdempotencyKey::query()->whereKey($id)->update([
                'response_status' => $created->status,
                'resource_id' => $created->resourceId,
            ]);

            return new IdempotentResult($created->status, $created->resourceId, false);
        }, self::TRANSACTION_ATTEMPTS);
    }

    private function replay(string $scope, string $key, string $fingerprint): IdempotentResult
    {
        $existing = IdempotencyKey::query()->where('scope', $scope)->where('key', $key)->first();

        if ($existing === null || $existing->resource_id === null) {
            throw ApiException::unavailable(self::RETRY_AFTER_SECONDS);
        }

        if (! hash_equals($existing->request_hash, $fingerprint)) {
            throw ApiException::validation([
                ['location' => 'header.Idempotency-Key', 'code' => 'IDEMPOTENCY_KEY_REUSED'],
            ]);
        }

        return new IdempotentResult((int) $existing->response_status, $existing->resource_id, true);
    }
}

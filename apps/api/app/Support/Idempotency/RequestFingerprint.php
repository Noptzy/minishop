<?php

namespace App\Support\Idempotency;

final class RequestFingerprint
{
    public static function of(array $payload): string
    {
        return hash('sha256', json_encode(self::canonical($payload), JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE));
    }

    private static function canonical(array $value): array
    {
        if (! array_is_list($value)) {
            ksort($value);
        }

        return array_map(
            fn (mixed $item): mixed => is_array($item) ? self::canonical($item) : $item,
            $value,
        );
    }
}

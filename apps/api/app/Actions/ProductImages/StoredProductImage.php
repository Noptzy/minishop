<?php

namespace App\Actions\ProductImages;

final class StoredProductImage
{
    public function __construct(
        public readonly string $url,
        public readonly int $width,
        public readonly int $height,
        public readonly int $bytes,
    ) {}
}

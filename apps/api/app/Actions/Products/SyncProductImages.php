<?php

namespace App\Actions\Products;

use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Support\Str;

final class SyncProductImages
{
    public function execute(Product $product, array $urls): void
    {
        ProductImage::query()->where('product_id', $product->id)->delete();

        $rows = [];

        foreach (array_values($urls) as $position => $url) {
            $rows[] = [
                'id' => (string) Str::ulid(),
                'product_id' => $product->id,
                'url' => $url,
                'position' => $position,
                'created_at' => now(),
            ];
        }

        if ($rows !== []) {
            ProductImage::query()->insert($rows);
        }

        $product->load('images');
    }
}

<?php

namespace App\Actions\Catalog;

use App\Exceptions\ApiException;
use App\Models\Product;

final class FindProduct
{
    public function execute(string $id, bool $withTrashed = false): Product
    {
        $query = Product::query()->with(['category', 'images']);

        if ($withTrashed) {
            $query->withTrashed();
        }

        return $query->find($id) ?? throw ApiException::notFound();
    }
}

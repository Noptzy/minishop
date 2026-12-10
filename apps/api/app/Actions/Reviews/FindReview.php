<?php

namespace App\Actions\Reviews;

use App\Exceptions\ApiException;
use App\Models\ProductReview;

final class FindReview
{
    public function execute(string $id): ProductReview
    {
        return ProductReview::query()->with('product:id,name')->find($id) ?? throw ApiException::notFound();
    }
}

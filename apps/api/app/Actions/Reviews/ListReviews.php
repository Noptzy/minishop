<?php

namespace App\Actions\Reviews;

use App\Models\ProductReview;
use App\Support\Listing\ListQuery;
use App\Support\Listing\Page;
use App\Support\Listing\PageFetcher;

final class ListReviews
{
    public function __construct(private readonly PageFetcher $pages) {}

    public function execute(ListQuery $list, ?string $productId, ?int $rating): Page
    {
        $query = ProductReview::query()->with('product:id,name');

        if ($productId !== null) {
            $query->where('product_id', $productId);
        }

        if ($rating !== null) {
            $query->where('rating', $rating);
        }

        return $this->pages->fetch($query, $list);
    }
}

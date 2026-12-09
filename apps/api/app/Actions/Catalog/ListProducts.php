<?php

namespace App\Actions\Catalog;

use App\Models\Category;
use App\Models\Product;
use App\Support\Listing\LikePattern;
use App\Support\Listing\ListQuery;
use App\Support\Listing\Page;
use App\Support\Listing\PageFetcher;

final class ListProducts
{
    public function __construct(private readonly PageFetcher $pages) {}

    public function execute(ListQuery $list, ?string $categorySlug, string $trashed = 'without'): Page
    {
        $query = Product::query()->with(['category', 'images']);

        match ($trashed) {
            'only' => $query->onlyTrashed(),
            'with' => $query->withTrashed(),
            default => null,
        };

        if ($categorySlug !== null) {
            $query->whereIn('category_id', Category::query()->where('slug', $categorySlug)->select('id'));
        }

        if ($list->search !== null) {
            $query->where('name', 'ilike', LikePattern::contains($list->search));
        }

        return $this->pages->fetch($query, $list);
    }
}

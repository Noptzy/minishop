<?php

namespace App\Actions\Catalog;

use App\Models\Category;
use App\Models\Product;
use App\Support\Listing\LikePattern;
use App\Support\Listing\ListQuery;
use App\Support\Listing\Page;
use App\Support\Listing\PageFetcher;
use App\Support\Listing\ProductFilters;
use Illuminate\Database\Eloquent\Builder;

final class ListProducts
{
    public function __construct(private readonly PageFetcher $pages) {}

    public function execute(ListQuery $list, ?string $categorySlug, string $trashed = 'without', ?ProductFilters $filters = null): Page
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

        $this->applyFilters($query, $filters ?? new ProductFilters);

        return $this->pages->fetch($query, $list);
    }

    private function applyFilters(Builder $query, ProductFilters $filters): void
    {
        if ($filters->minPrice !== null) {
            $query->where('price', '>=', $filters->minPrice);
        }

        if ($filters->maxPrice !== null) {
            $query->where('price', '<=', $filters->maxPrice);
        }

        if ($filters->minRating !== null) {
            $query->where('rating_count', '>', 0)->whereRaw('rating_sum >= ? * rating_count', [$filters->minRating]);
        }

        if ($filters->inStock) {
            $query->where('stock', '>', 0);
        }
    }
}

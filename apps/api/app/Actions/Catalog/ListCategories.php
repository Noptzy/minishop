<?php

namespace App\Actions\Catalog;

use App\Models\Category;
use App\Support\Listing\LikePattern;
use App\Support\Listing\ListQuery;
use App\Support\Listing\Page;
use App\Support\Listing\PageFetcher;

final class ListCategories
{
    public function __construct(private readonly PageFetcher $pages) {}

    public function execute(ListQuery $list): Page
    {
        $query = Category::query();

        if ($list->search !== null) {
            $query->where('name', 'ilike', LikePattern::contains($list->search));
        }

        return $this->pages->fetch($query, $list);
    }
}

<?php

namespace App\Actions\Orders;

use App\Models\Order;
use App\Support\Listing\LikePattern;
use App\Support\Listing\ListQuery;
use App\Support\Listing\Page;
use App\Support\Listing\PageFetcher;

final class ListOrders
{
    public function __construct(private readonly PageFetcher $pages) {}

    public function execute(ListQuery $list): Page
    {
        $query = Order::query()->withCount('items');

        if ($list->search !== null) {
            $query->where('customer_name', 'ilike', LikePattern::contains($list->search));
        }

        if ($list->range !== null) {
            $query->whereBetween('created_at', $list->range);
        }

        return $this->pages->fetch($query, $list);
    }
}

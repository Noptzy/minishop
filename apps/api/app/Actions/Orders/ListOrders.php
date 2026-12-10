<?php

namespace App\Actions\Orders;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\ProductImage;
use App\Support\Listing\LikePattern;
use App\Support\Listing\ListQuery;
use App\Support\Listing\Page;
use App\Support\Listing\PageFetcher;

final class ListOrders
{
    public function __construct(private readonly PageFetcher $pages) {}

    public function execute(ListQuery $list, ?string $productId = null): Page
    {
        $query = Order::query()->withCount('items')->addSelect([
            'first_item_name' => OrderItem::query()
                ->select('product_name')
                ->whereColumn('order_items.order_id', 'orders.id')
                ->orderBy('order_items.id')
                ->limit(1),
            'first_item_image_url' => ProductImage::query()
                ->select('product_images.url')
                ->join('order_items', 'order_items.product_id', '=', 'product_images.product_id')
                ->whereColumn('order_items.order_id', 'orders.id')
                ->orderBy('order_items.id')
                ->orderBy('product_images.position')
                ->limit(1),
        ]);

        if ($productId !== null) {
            $query->whereHas('items', fn ($items) => $items->where('product_id', $productId));
        }

        if ($list->search !== null) {
            $query->where('customer_name', 'ilike', LikePattern::contains($list->search));
        }

        if ($list->range !== null) {
            $query->whereBetween('created_at', $list->range);
        }

        return $this->pages->fetch($query, $list);
    }
}

<?php

namespace App\Actions\Dashboard\Queries;

use App\Enums\FunnelStage;
use App\Models\Product;
use Carbon\CarbonImmutable;

final class ProductFunnel
{
    private const SOLD_IN_PERIOD = 'exists (select 1 from order_items'
        .' join orders on orders.id = order_items.order_id'
        .' where order_items.product_id = products.id and orders.created_at between ? and ?)';

    public function between(CarbonImmutable $from, CarbonImmutable $to): array
    {
        $window = [$from->utc(), $to->utc()];
        $sold = self::SOLD_IN_PERIOD;

        $counts = Product::query()
            ->selectRaw('count(*) as active')
            ->selectRaw('count(*) filter (where stock > 0) as available')
            ->selectRaw("count(*) filter (where stock > 0 and {$sold}) as sold", $window)
            ->selectRaw("count(*) filter (where stock > 0 and {$sold} and rating_count > 0) as reviewed", $window)
            ->first();

        return [
            ['stage' => FunnelStage::Active, 'count' => (int) $counts->active],
            ['stage' => FunnelStage::Available, 'count' => (int) $counts->available],
            ['stage' => FunnelStage::Sold, 'count' => (int) $counts->sold],
            ['stage' => FunnelStage::Reviewed, 'count' => (int) $counts->reviewed],
        ];
    }
}

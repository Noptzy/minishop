<?php

namespace App\Actions\Catalog;

use Illuminate\Support\Facades\DB;

final class RatingBreakdown
{
    private const STARS = [5, 4, 3, 2, 1];

    public function for(string $productId): array
    {
        $counts = DB::table('product_reviews')
            ->where('product_id', $productId)
            ->selectRaw('rating, count(*) as total')
            ->groupBy('rating')
            ->pluck('total', 'rating');

        return array_map(
            fn (int $stars): array => ['stars' => $stars, 'count' => (int) ($counts[$stars] ?? 0)],
            self::STARS,
        );
    }
}

<?php

namespace App\Actions\Dashboard\Queries;

use Illuminate\Support\Facades\DB;

final class ReviewRatings
{
    private const HIGHEST_STARS = 5;

    public function snapshot(): array
    {
        $counts = DB::table('product_reviews')
            ->groupBy('rating')
            ->selectRaw('rating, count(*) as total')
            ->pluck('total', 'rating');

        $distribution = [];
        $total = 0;
        $weighted = 0;

        for ($stars = self::HIGHEST_STARS; $stars >= 1; $stars--) {
            $count = (int) $counts->get($stars, 0);
            $distribution[] = ['stars' => $stars, 'count' => $count];
            $total += $count;
            $weighted += $stars * $count;
        }

        return [
            'total' => $total,
            'average' => $total === 0 ? null : round($weighted / $total, 1),
            'distribution' => $distribution,
        ];
    }
}

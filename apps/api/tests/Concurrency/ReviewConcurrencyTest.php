<?php

namespace Tests\Concurrency;

use App\Models\ProductReview;
use Closure;
use Illuminate\Foundation\Testing\DatabaseTruncation;
use Illuminate\Support\Facades\Concurrency;
use Illuminate\Support\Str;
use Tests\TestCase;
use Tests\Testkit\ConcurrentActions;
use Tests\Testkit\Fixtures;

final class ReviewConcurrencyTest extends TestCase
{
    use DatabaseTruncation, Fixtures;

    private static function reviewTask(string $productId, int $rating, string $key): Closure
    {
        return static fn (): array => ConcurrentActions::review($productId, $rating, $key);
    }

    public function test_simultaneous_reviews_never_lose_a_vote_in_the_product_totals(): void
    {
        $product = $this->product();
        $tasks = [];

        foreach (range(1, 16) as $voter) {
            $tasks[] = self::reviewTask($product->id, ($voter % 5) + 1, "voter-key-{$voter}-".Str::random(8));
        }

        $results = Concurrency::run($tasks);

        $this->assertSame(16, count(array_filter($results, fn (array $result): bool => $result['outcome'] === 'created')));

        $fresh = $product->fresh();
        $this->assertSame(16, $fresh->rating_count);
        $this->assertSame((int) ProductReview::query()->sum('rating'), $fresh->rating_sum);
        $this->assertSame(16, ProductReview::query()->count());
    }

    public function test_one_review_sent_many_times_at_once_is_counted_exactly_once(): void
    {
        $product = $this->product();
        $key = 'same-click-'.Str::random(8);
        $tasks = array_fill(0, 8, self::reviewTask($product->id, 5, $key));

        $results = Concurrency::run($tasks);

        $created = count(array_filter($results, fn (array $result): bool => $result['outcome'] === 'created'));
        $this->assertSame(1, $created);
        $this->assertSame(1, ProductReview::query()->count());
        $this->assertSame(1, $product->fresh()->rating_count);
    }
}

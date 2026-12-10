<?php

namespace Tests\Feature\Database;

use App\Models\Product;
use App\Models\ProductReview;
use Database\Seeders\CategorySeeder;
use Database\Seeders\ProductSeeder;
use Database\Seeders\ReviewSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

final class ReviewSeederTest extends TestCase
{
    use RefreshDatabase;

    private function seedReviews(): void
    {
        $this->seed([CategorySeeder::class, ProductSeeder::class, ReviewSeeder::class]);
    }

    public function test_every_product_gets_a_believable_set_of_reviews(): void
    {
        $this->seedReviews();

        foreach (Product::query()->get() as $product) {
            $count = ProductReview::query()->where('product_id', $product->id)->count();

            $this->assertGreaterThanOrEqual(5, $count, $product->name);
            $this->assertLessThanOrEqual(13, $count, $product->name);
        }
    }

    public function test_the_stored_totals_always_match_the_reviews(): void
    {
        $this->seedReviews();

        foreach (Product::query()->get() as $product) {
            $reviews = ProductReview::query()->where('product_id', $product->id);

            $this->assertSame($reviews->count(), $product->rating_count, $product->name);
            $this->assertSame((int) $reviews->sum('rating'), $product->rating_sum, $product->name);
        }
    }

    public function test_ratings_stay_in_range_and_lean_positive_like_a_real_shop(): void
    {
        $this->seedReviews();

        $ratings = ProductReview::query()->pluck('rating');

        $this->assertTrue($ratings->every(fn (int $rating): bool => $rating >= 1 && $rating <= 5));
        $this->assertGreaterThan(4.0, $ratings->avg());
        $this->assertTrue($ratings->contains(5));
    }

    public function test_reviews_are_dated_in_the_past_and_have_a_name(): void
    {
        $this->seedReviews();

        foreach (ProductReview::query()->get() as $review) {
            $this->assertLessThanOrEqual(now(), $review->created_at);
            $this->assertNotSame('', $review->author_name);
        }
    }

    public function test_running_it_again_does_not_double_the_totals(): void
    {
        $this->seedReviews();
        $count = ProductReview::query()->count();
        $sum = Product::query()->sum('rating_sum');

        $this->seed(ReviewSeeder::class);

        $this->assertSame($count, ProductReview::query()->count());
        $this->assertEquals($sum, Product::query()->sum('rating_sum'));
    }
}

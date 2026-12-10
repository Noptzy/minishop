<?php

namespace Tests\Feature\Catalog;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;
use Tests\Testkit\Fixtures;

final class ReviewListingTest extends TestCase
{
    use Fixtures, RefreshDatabase;

    public function test_it_lists_reviews_newest_first_with_the_product_name_and_page_metadata(): void
    {
        $product = $this->product(['name' => 'Kopi Gayo']);
        $this->review($product, 5, ['author_name' => 'Lama', 'created_at' => Carbon::now()->subDays(3)]);
        $this->review($product, 4, ['author_name' => 'Baru', 'created_at' => Carbon::now()]);

        $this->getJson('/api/v1/reviews')
            ->assertOk()
            ->assertJsonPath('meta', ['page' => 1, 'pageSize' => 10, 'totalPages' => 1, 'isTotalExact' => true, 'hasNext' => false])
            ->assertJsonPath('data.0.authorName', 'Baru')
            ->assertJsonPath('data.0.productName', 'Kopi Gayo')
            ->assertJsonPath('data.1.authorName', 'Lama')
            ->assertJsonStructure(['data' => [['id', 'productId', 'productName', 'authorName', 'rating', 'comment', 'createdAt']]]);
    }

    public function test_it_filters_by_product_and_by_rating(): void
    {
        $first = $this->product();
        $second = $this->product();
        $this->review($first, 5);
        $this->review($first, 2);
        $this->review($second, 5);

        $this->getJson("/api/v1/reviews?productId={$first->id}")->assertJsonCount(2, 'data');
        $this->getJson("/api/v1/reviews?productId={$first->id}&rating=2")->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/reviews?rating=5')->assertJsonCount(2, 'data');
        $this->getJson('/api/v1/reviews?rating=3')->assertJsonCount(0, 'data');
    }

    public function test_it_sorts_by_rating_in_both_directions(): void
    {
        $product = $this->product();
        foreach ([3, 5, 1] as $rating) {
            $this->review($product, $rating);
        }

        $this->assertSame([5, 3, 1], array_column($this->getJson('/api/v1/reviews?sort=rating&order=desc')->json('data'), 'rating'));
        $this->assertSame([1, 3, 5], array_column($this->getJson('/api/v1/reviews?sort=rating&order=asc')->json('data'), 'rating'));
    }

    public function test_it_paginates(): void
    {
        $product = $this->product();
        foreach (range(1, 12) as $ignored) {
            $this->review($product);
        }

        $this->getJson('/api/v1/reviews?pageSize=10')->assertJsonCount(10, 'data')->assertJsonPath('meta.hasNext', true);
        $this->getJson('/api/v1/reviews?pageSize=10&page=2')->assertJsonCount(2, 'data')->assertJsonPath('meta.hasNext', false);
    }

    public function test_an_empty_shop_returns_an_empty_page_not_an_error(): void
    {
        $this->getJson('/api/v1/reviews')->assertOk()->assertJsonCount(0, 'data')->assertJsonPath('meta.totalPages', 1);
    }

    public function test_a_review_of_a_deleted_product_still_shows_its_name(): void
    {
        $product = $this->product(['name' => 'Produk Lama']);
        $this->review($product);
        $product->delete();

        $this->getJson('/api/v1/reviews')->assertJsonPath('data.0.productName', 'Produk Lama');
    }

    #[DataProvider('invalidQueries')]
    public function test_it_rejects_invalid_queries(string $query): void
    {
        $this->getJson("/api/v1/reviews?{$query}")->assertStatus(422)->assertJsonPath('code', 'VALIDATION_FAILED');
    }

    public static function invalidQueries(): array
    {
        return [
            'rating zero' => ['rating=0'],
            'rating six' => ['rating=6'],
            'rating text' => ['rating=bagus'],
            'unknown product' => ['productId='.(string) Str::ulid()],
            'malformed product id' => ['productId=abc'],
            'unknown sort' => ['sort=authorName'],
            'page size over cap' => ['pageSize=500'],
        ];
    }
}

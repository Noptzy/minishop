<?php

namespace Tests\Feature\Catalog;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Tests\Testkit\Fixtures;

final class ProductRatingTest extends TestCase
{
    use Fixtures, RefreshDatabase;

    public function test_a_product_without_reviews_has_no_average_instead_of_a_fake_zero(): void
    {
        $product = $this->product();

        $this->getJson("/api/v1/products/{$product->id}")
            ->assertOk()
            ->assertJsonPath('data.ratingAverage', null)
            ->assertJsonPath('data.ratingCount', 0)
            ->assertJsonPath('data.soldCount', 0);
    }

    public function test_the_average_is_rounded_to_one_decimal(): void
    {
        $product = $this->product();

        foreach ([5, 4, 4] as $rating) {
            $this->review($product, $rating);
        }

        $this->getJson("/api/v1/products/{$product->id}")
            ->assertJsonPath('data.ratingAverage', 4.3)
            ->assertJsonPath('data.ratingCount', 3);
    }

    public function test_the_detail_lists_every_star_level_even_without_votes(): void
    {
        $product = $this->product();
        $this->review($product, 5);
        $this->review($product, 5);
        $this->review($product, 2);

        $breakdown = $this->getJson("/api/v1/products/{$product->id}")->assertOk()->json('data.ratingBreakdown');

        $this->assertSame([5, 4, 3, 2, 1], array_column($breakdown, 'stars'));
        $this->assertSame([2, 0, 0, 1, 0], array_column($breakdown, 'count'));
    }

    public function test_the_breakdown_belongs_to_the_detail_only(): void
    {
        $this->product();

        $this->assertArrayNotHasKey('ratingBreakdown', $this->getJson('/api/v1/products')->json('data.0'));
    }

    public function test_the_list_carries_rating_and_sales_for_each_card(): void
    {
        $product = $this->product();
        $this->review($product, 4);

        $row = $this->getJson('/api/v1/products')->assertOk()->json('data.0');

        $this->assertEquals(4, $row['ratingAverage']);
        $this->assertSame(1, $row['ratingCount']);
        $this->assertArrayHasKey('soldCount', $row);
    }

    public function test_best_selling_sorts_by_sold_count_with_a_stable_tiebreak(): void
    {
        $slow = $this->product(['name' => 'Lambat', 'stock' => 50]);
        $fast = $this->product(['name' => 'Cepat', 'stock' => 50]);
        $none = $this->product(['name' => 'Belum laku', 'stock' => 50]);

        $this->checkout([['productId' => $fast->id, 'quantity' => 5]])->assertCreated();
        $this->checkout([['productId' => $slow->id, 'quantity' => 2]])->assertCreated();

        $names = array_column(
            $this->getJson('/api/v1/products?sort=sold&order=desc')->assertOk()->json('data'),
            'name',
        );

        $this->assertSame(['Cepat', 'Lambat', 'Belum laku'], $names);
        $this->assertSame('Belum laku', $none->name);
    }

    public function test_an_unknown_sort_is_still_rejected(): void
    {
        $this->getJson('/api/v1/products?sort=rating')->assertStatus(422);
    }

    public function test_a_missing_or_deleted_product_has_no_detail(): void
    {
        $gone = $this->product();
        $gone->delete();

        $this->getJson("/api/v1/products/{$gone->id}")->assertNotFound();
    }
}

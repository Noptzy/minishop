<?php

namespace Tests\Feature\Orders;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Tests\Testkit\Fixtures;

final class SoldCountTest extends TestCase
{
    use Fixtures, RefreshDatabase;

    public function test_a_checkout_adds_the_quantity_to_sold_count_together_with_the_stock_drop(): void
    {
        $product = $this->product(['stock' => 10]);

        $this->checkout([['productId' => $product->id, 'quantity' => 3]])->assertCreated();

        $fresh = $product->fresh();
        $this->assertSame(7, $fresh->stock);
        $this->assertSame(3, $fresh->sold_count);
    }

    public function test_a_rejected_checkout_counts_nothing_for_any_line(): void
    {
        $plenty = $this->product(['stock' => 10]);
        $scarce = $this->product(['stock' => 1]);

        $this->checkout([
            ['productId' => $plenty->id, 'quantity' => 4],
            ['productId' => $scarce->id, 'quantity' => 2],
        ])->assertStatus(422);

        $this->assertSame(0, $plenty->fresh()->sold_count);
        $this->assertSame(0, $scarce->fresh()->sold_count);
    }

    public function test_a_retried_checkout_with_the_same_key_counts_once(): void
    {
        $product = $this->product(['stock' => 10]);
        $items = [['productId' => $product->id, 'quantity' => 2]];

        $this->checkout($items, 'retry-key-0001')->assertCreated();
        $this->checkout($items, 'retry-key-0001')->assertCreated()->assertHeader('Idempotent-Replayed', 'true');

        $this->assertSame(2, $product->fresh()->sold_count);
    }

    public function test_sold_count_always_equals_the_sum_of_ordered_quantities(): void
    {
        $product = $this->product(['stock' => 100]);

        foreach ([1, 4, 2, 7] as $quantity) {
            $this->checkout([['productId' => $product->id, 'quantity' => $quantity]])->assertCreated();
        }

        $this->assertSame(14, $product->fresh()->sold_count);
        $this->assertSame(86, $product->fresh()->stock);
    }
}

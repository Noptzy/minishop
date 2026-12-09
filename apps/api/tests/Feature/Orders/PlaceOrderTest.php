<?php

namespace Tests\Feature\Orders;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Tests\Testkit\Fixtures;

final class PlaceOrderTest extends TestCase
{
    use Fixtures, RefreshDatabase;

    public function test_checkout_creates_the_order_and_reduces_stock(): void
    {
        $kaos = $this->product(['name' => 'Kaos', 'price' => 89000, 'stock' => 10]);
        $topi = $this->product(['name' => 'Topi', 'price' => 50000, 'stock' => 4]);

        $this->checkout([
            ['productId' => $kaos->id, 'quantity' => 2],
            ['productId' => $topi->id, 'quantity' => 1],
        ])
            ->assertCreated()
            ->assertJsonPath('data.total', 228000)
            ->assertJsonPath('data.customerName', 'Budi Santoso')
            ->assertJsonCount(2, 'data.items')
            ->assertJsonPath('data.items.0.productName', 'Kaos')
            ->assertJsonPath('data.items.0.subtotal', 178000);

        $this->assertSame(8, $kaos->fresh()->stock);
        $this->assertSame(3, $topi->fresh()->stock);
    }

    public function test_the_order_keeps_the_price_and_name_from_checkout_time(): void
    {
        $product = $this->product(['name' => 'Kaos', 'price' => 89000]);

        $orderId = $this->checkout([['productId' => $product->id, 'quantity' => 1]])->json('data.id');
        $product->update(['name' => 'Kaos Baru', 'price' => 1]);

        $this->getJson("/api/v1/orders/{$orderId}")
            ->assertOk()
            ->assertJsonPath('data.items.0.productName', 'Kaos')
            ->assertJsonPath('data.items.0.unitPrice', 89000)
            ->assertJsonPath('data.total', 89000);
    }

    public function test_duplicate_lines_for_one_product_are_merged(): void
    {
        $product = $this->product(['stock' => 10, 'price' => 1000]);

        $this->checkout([
            ['productId' => $product->id, 'quantity' => 2],
            ['productId' => $product->id, 'quantity' => 3],
        ])
            ->assertCreated()
            ->assertJsonCount(1, 'data.items')
            ->assertJsonPath('data.items.0.quantity', 5)
            ->assertJsonPath('data.total', 5000);

        $this->assertSame(5, $product->fresh()->stock);
    }

    public function test_merged_duplicate_lines_cannot_exceed_stock(): void
    {
        $product = $this->product(['stock' => 4]);

        $this->checkout([
            ['productId' => $product->id, 'quantity' => 3],
            ['productId' => $product->id, 'quantity' => 3],
        ])->assertStatus(422)->assertJsonFragment(['code' => 'INSUFFICIENT_STOCK']);

        $this->assertSame(4, $product->fresh()->stock);
    }

    public function test_a_buyer_can_take_the_last_unit_exactly(): void
    {
        $product = $this->product(['stock' => 1]);

        $this->checkout([['productId' => $product->id, 'quantity' => 1]])->assertCreated();
        $this->checkout([['productId' => $product->id, 'quantity' => 1]])->assertStatus(422);

        $this->assertSame(0, $product->fresh()->stock);
    }

    public function test_uppercase_ulids_are_accepted(): void
    {
        $product = $this->product();

        $this->checkout([['productId' => strtoupper($product->id), 'quantity' => 1]])->assertCreated();
    }

    public function test_unicode_and_emoji_names_are_stored_as_given(): void
    {
        $product = $this->product();

        $this->checkout(
            [['productId' => $product->id, 'quantity' => 1]],
            null,
            ['customerName' => 'Siti Nurhaliza 🛒', 'customerAddress' => 'Jl. Kebon Jeruk Raya No. 5 🏠'],
        )
            ->assertCreated()
            ->assertJsonPath('data.customerName', 'Siti Nurhaliza 🛒');
    }
}

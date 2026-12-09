<?php

namespace Tests\Feature\Orders;

use App\Models\Order;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Tests\Testkit\Fixtures;

final class PlaceOrderProductChangesTest extends TestCase
{
    use Fixtures, RefreshDatabase;

    public function test_a_replay_returns_the_original_order_even_after_the_product_is_deleted(): void
    {
        $product = $this->product(['stock' => 5]);
        $items = [['productId' => $product->id, 'quantity' => 2]];

        $first = $this->checkout($items, 'key-after-delete-0001')->assertCreated();
        $product->delete();
        $second = $this->checkout($items, 'key-after-delete-0001')
            ->assertCreated()
            ->assertHeader('Idempotent-Replayed', 'true');

        $this->assertSame($first->json('data.id'), $second->json('data.id'));
        $this->assertSame(1, Order::query()->count());
        $this->assertSame(3, Product::withTrashed()->findOrFail($product->id)->stock);
    }

    public function test_a_deleted_product_is_unavailable_until_it_is_restored(): void
    {
        $product = $this->product(['stock' => 5]);
        $items = [['productId' => $product->id, 'quantity' => 1]];

        $product->delete();
        $this->checkout($items)
            ->assertStatus(422)
            ->assertJsonFragment(['location' => 'body.items.0.productId', 'code' => 'PRODUCT_UNAVAILABLE']);

        $product->restore();
        $this->checkout($items)->assertCreated();

        $this->assertSame(4, $product->fresh()->stock);
        $this->assertSame(1, Order::query()->count());
    }

    public function test_an_order_keeps_its_lines_after_the_product_is_deleted(): void
    {
        $product = $this->product(['name' => 'Kaos', 'price' => 89000, 'stock' => 5]);

        $orderId = $this->checkout([['productId' => $product->id, 'quantity' => 2]])->assertCreated()->json('data.id');
        $product->delete();

        $this->getJson("/api/v1/orders/{$orderId}")
            ->assertOk()
            ->assertJsonPath('data.items.0.productName', 'Kaos')
            ->assertJsonPath('data.items.0.unitPrice', 89000)
            ->assertJsonPath('data.items.0.quantity', 2);
    }

    public function test_a_price_change_after_checkout_does_not_touch_the_order(): void
    {
        $product = $this->product(['price' => 100000, 'stock' => 5]);

        $orderId = $this->checkout([['productId' => $product->id, 'quantity' => 1]])->assertCreated()->json('data.id');
        $product->update(['price' => 175000]);

        $this->getJson("/api/v1/orders/{$orderId}")
            ->assertJsonPath('data.items.0.unitPrice', 100000)
            ->assertJsonPath('data.total', 100000);
    }
}

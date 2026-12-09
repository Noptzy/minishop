<?php

namespace Tests\Feature\Orders;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;
use Tests\Testkit\Fixtures;

final class ShowOrderTest extends TestCase
{
    use Fixtures, RefreshDatabase;

    public function test_the_buyer_can_open_the_order_by_its_id(): void
    {
        $product = $this->product(['name' => 'Kaos', 'price' => 89000]);
        $orderId = $this->checkout([['productId' => $product->id, 'quantity' => 2]])->json('data.id');

        $this->getJson("/api/v1/orders/{$orderId}")
            ->assertOk()
            ->assertJsonPath('data.id', $orderId)
            ->assertJsonPath('data.total', 178000)
            ->assertJsonPath('data.items.0.quantity', 2);
    }

    public function test_order_ids_are_not_sequential_integers(): void
    {
        $product = $this->product(['stock' => 10]);

        $first = $this->checkout([['productId' => $product->id, 'quantity' => 1]])->json('data.id');

        $this->assertSame(26, strlen($first));
        $this->getJson('/api/v1/orders/1')->assertNotFound();
    }

    public function test_unknown_orders_are_not_found(): void
    {
        $this->getJson('/api/v1/orders/'.Str::ulid())->assertNotFound()->assertJsonPath('code', 'NOT_FOUND');
    }
}

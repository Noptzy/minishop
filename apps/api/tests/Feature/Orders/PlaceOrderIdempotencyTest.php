<?php

namespace Tests\Feature\Orders;

use App\Models\IdempotencyKey;
use App\Models\Order;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Tests\Testkit\Fixtures;

final class PlaceOrderIdempotencyTest extends TestCase
{
    use Fixtures, RefreshDatabase;

    public function test_repeating_a_request_with_the_same_key_returns_the_same_order_once(): void
    {
        $product = $this->product(['stock' => 5]);
        $items = [['productId' => $product->id, 'quantity' => 2]];

        $first = $this->checkout($items, 'key-replay-0001')->assertCreated();
        $second = $this->checkout($items, 'key-replay-0001')->assertCreated()->assertHeader('Idempotent-Replayed', 'true');

        $this->assertSame($first->json('data.id'), $second->json('data.id'));
        $this->assertSame(1, Order::query()->count());
        $this->assertSame(3, $product->fresh()->stock);
    }

    public function test_reusing_a_key_with_a_different_payload_is_rejected(): void
    {
        $product = $this->product(['stock' => 10]);

        $this->checkout([['productId' => $product->id, 'quantity' => 1]], 'key-reuse-0001')->assertCreated();

        $this->checkout([['productId' => $product->id, 'quantity' => 3]], 'key-reuse-0001')
            ->assertStatus(422)
            ->assertJsonFragment(['location' => 'header.Idempotency-Key', 'code' => 'IDEMPOTENCY_KEY_REUSED']);

        $this->assertSame(9, $product->fresh()->stock);
        $this->assertSame(1, Order::query()->count());
    }

    public function test_the_same_key_is_treated_as_new_after_it_expires(): void
    {
        $product = $this->product(['stock' => 10]);
        $items = [['productId' => $product->id, 'quantity' => 1]];

        $this->checkout($items, 'key-expiry-0001')->assertCreated();
        $this->travel(11)->minutes();
        $this->checkout($items, 'key-expiry-0001')->assertCreated()->assertHeaderMissing('Idempotent-Replayed');

        $this->assertSame(2, Order::query()->count());
        $this->assertSame(8, $product->fresh()->stock);
    }

    public function test_a_missing_idempotency_key_is_rejected(): void
    {
        $product = $this->product();

        $this->postJson('/api/v1/orders', [
            'customerName' => 'Budi Santoso',
            'customerPhone' => '081234567890',
            'customerAddress' => 'Jl. Merdeka No. 1',
            'items' => [['productId' => $product->id, 'quantity' => 1]],
        ])
            ->assertStatus(422)
            ->assertJsonFragment(['location' => 'header.Idempotency-Key', 'code' => 'REQUIRED']);
    }

    public function test_malformed_idempotency_keys_are_rejected(): void
    {
        $product = $this->product();
        $items = [['productId' => $product->id, 'quantity' => 1]];

        foreach (['short', 'has spaces in the key', str_repeat('a', 129)] as $key) {
            $this->checkout($items, $key)
                ->assertStatus(422)
                ->assertJsonFragment(['location' => 'header.Idempotency-Key', 'code' => 'INVALID']);
        }

        $this->assertSame(0, Order::query()->count());
    }

    public function test_insufficient_stock_leaves_no_trace_and_the_key_can_be_used_again(): void
    {
        $product = $this->product(['stock' => 2]);

        $this->checkout([['productId' => $product->id, 'quantity' => 3]], 'key-retry-0001')
            ->assertStatus(422)
            ->assertJsonFragment(['location' => 'body.items.0.quantity', 'code' => 'INSUFFICIENT_STOCK']);

        $this->assertSame(2, $product->fresh()->stock);
        $this->assertSame(0, Order::query()->count());
        $this->assertSame(0, IdempotencyKey::query()->count());

        $this->checkout([['productId' => $product->id, 'quantity' => 2]], 'key-retry-0001')->assertCreated();
        $this->assertSame(0, $product->fresh()->stock);
    }
}

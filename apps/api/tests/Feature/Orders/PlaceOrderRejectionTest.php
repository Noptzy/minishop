<?php

namespace Tests\Feature\Orders;

use App\Models\OrderItem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;
use Tests\Testkit\Fixtures;

final class PlaceOrderRejectionTest extends TestCase
{
    use Fixtures, RefreshDatabase;

    public function test_one_failing_line_rolls_back_every_other_line(): void
    {
        $plenty = $this->product(['stock' => 10]);
        $scarce = $this->product(['stock' => 1]);

        $this->checkout([
            ['productId' => $plenty->id, 'quantity' => 4],
            ['productId' => $scarce->id, 'quantity' => 2],
        ])
            ->assertStatus(422)
            ->assertJsonFragment(['location' => 'body.items.1.quantity', 'code' => 'INSUFFICIENT_STOCK']);

        $this->assertSame(10, $plenty->fresh()->stock);
        $this->assertSame(1, $scarce->fresh()->stock);
        $this->assertSame(0, OrderItem::query()->count());
    }

    public function test_every_failing_line_is_reported_together(): void
    {
        $scarce = $this->product(['stock' => 1]);
        $gone = $this->product();
        $gone->delete();

        $this->checkout([
            ['productId' => $scarce->id, 'quantity' => 5],
            ['productId' => $gone->id, 'quantity' => 1],
            ['productId' => (string) Str::ulid(), 'quantity' => 1],
        ])
            ->assertStatus(422)
            ->assertJsonFragment(['location' => 'body.items.0.quantity', 'code' => 'INSUFFICIENT_STOCK'])
            ->assertJsonFragment(['location' => 'body.items.1.productId', 'code' => 'PRODUCT_UNAVAILABLE'])
            ->assertJsonFragment(['location' => 'body.items.2.productId', 'code' => 'PRODUCT_UNAVAILABLE']);
    }

    #[DataProvider('invalidPayloads')]
    public function test_it_rejects_invalid_payloads(array $overrides, string $location, string $code): void
    {
        $product = $this->product();

        $items = $overrides['items'] ?? [['productId' => $product->id, 'quantity' => 1]];

        $this->checkout($items, null, array_diff_key($overrides, ['items' => true]))
            ->assertStatus(422)
            ->assertJsonPath('code', 'VALIDATION_FAILED')
            ->assertJsonFragment(['location' => $location, 'code' => $code]);
    }

    public static function invalidPayloads(): array
    {
        $line = ['productId' => '01jzzzzzzzzzzzzzzzzzzzzzzz', 'quantity' => 1];

        return [
            'empty items' => [['items' => []], 'body.items', 'REQUIRED'],
            'too many lines' => [['items' => array_fill(0, 51, $line)], 'body.items', 'MAX'],
            'quantity zero' => [['items' => [['quantity' => 0] + $line]], 'body.items.0.quantity', 'MIN'],
            'quantity negative' => [['items' => [['quantity' => -1] + $line]], 'body.items.0.quantity', 'MIN'],
            'quantity above the cap' => [['items' => [['quantity' => 100] + $line]], 'body.items.0.quantity', 'MAX'],
            'quantity fractional' => [['items' => [['quantity' => 1.5] + $line]], 'body.items.0.quantity', 'INTEGER'],
            'product id malformed' => [['items' => [['productId' => 'nope'] + $line]], 'body.items.0.productId', 'ULID'],
            'name missing' => [['customerName' => null], 'body.customerName', 'REQUIRED'],
            'name only whitespace' => [['customerName' => '    '], 'body.customerName', 'REQUIRED'],
            'name too long' => [['customerName' => str_repeat('a', 121)], 'body.customerName', 'MAX'],
            'phone with letters' => [['customerPhone' => '0812abc3456'], 'body.customerPhone', 'REGEX'],
            'phone too short' => [['customerPhone' => '0812'], 'body.customerPhone', 'MIN'],
            'address too short' => [['customerAddress' => 'Jl'], 'body.customerAddress', 'MIN'],
            'address too long' => [['customerAddress' => str_repeat('a', 501)], 'body.customerAddress', 'MAX'],
        ];
    }
}

<?php

namespace Tests\Feature\Admin;

use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Tests\Testkit\Fixtures;

final class OrderListingTest extends TestCase
{
    use Fixtures, RefreshDatabase;

    private function order(string $name, int $total, int $daysAgo = 0): Order
    {
        $order = Order::query()->create([
            'customer_name' => $name,
            'customer_phone' => '081234567890',
            'customer_address' => 'Jl. Test No. 1',
            'total' => $total,
        ]);

        Order::query()->whereKey($order->id)->update(['created_at' => now()->subDays($daysAgo)]);

        return $order;
    }

    public function test_the_default_range_is_the_last_seven_days(): void
    {
        $headers = $this->adminHeaders();
        $this->order('Baru', 100, 0);
        $this->order('Kemarin Lusa', 100, 2);
        $this->order('Lama', 100, 10);

        $this->getJson('/api/v1/admin/orders', $headers)
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonMissing(['customerName' => 'Lama']);

        $this->getJson('/api/v1/admin/orders?range=all', $headers)->assertJsonCount(3, 'data');
        $this->getJson('/api/v1/admin/orders?range=30d', $headers)->assertJsonCount(3, 'data');
        $this->getJson('/api/v1/admin/orders?range=1d', $headers)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.customerName', 'Baru');
    }

    public function test_a_custom_range_needs_both_bounds_in_order(): void
    {
        $headers = $this->adminHeaders();

        $this->getJson('/api/v1/admin/orders?range=custom', $headers)
            ->assertStatus(422)
            ->assertJsonFragment(['location' => 'query.from', 'code' => 'REQUIRED_IF'])
            ->assertJsonFragment(['location' => 'query.to', 'code' => 'REQUIRED_IF']);

        $this->getJson('/api/v1/admin/orders?range=custom&from=2026-02-01&to=2026-01-01', $headers)
            ->assertStatus(422)
            ->assertJsonFragment(['location' => 'query.to', 'code' => 'AFTER_OR_EQUAL']);

        $this->getJson('/api/v1/admin/orders?range=forever', $headers)->assertStatus(422)->assertJsonFragment(['code' => 'IN']);
    }

    public function test_orders_can_be_searched_and_sorted(): void
    {
        $headers = $this->adminHeaders();
        $this->order('Siti Aminah', 300);
        $this->order('Budi Santoso', 100);
        $this->order('Sitorus', 200);

        $this->getJson('/api/v1/admin/orders?q=siti', $headers)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.customerName', 'Siti Aminah');

        $this->getJson('/api/v1/admin/orders?sort=total&order=asc', $headers)
            ->assertJsonPath('data.*.total', [100, 200, 300]);

        $this->getJson('/api/v1/admin/orders?sort=customerName', $headers)->assertStatus(422);
    }

    public function test_the_summary_counts_items_without_exposing_the_address(): void
    {
        $headers = $this->adminHeaders();
        $order = $this->order('Budi', 300);
        $product = $this->product();

        OrderItem::query()->create([
            'order_id' => $order->id,
            'product_id' => $product->id,
            'product_name' => $product->name,
            'unit_price' => 100,
            'quantity' => 3,
            'subtotal' => 300,
        ]);

        $this->getJson('/api/v1/admin/orders', $headers)
            ->assertJsonPath('data.0.itemCount', 1)
            ->assertJsonMissingPath('data.0.customerAddress');

        $this->getJson("/api/v1/admin/orders/{$order->id}", $headers)
            ->assertOk()
            ->assertJsonPath('data.customerAddress', 'Jl. Test No. 1')
            ->assertJsonPath('data.items.0.quantity', 3)
            ->assertJsonMissingPath('data.firstItemName');
    }

    public function test_orders_can_be_narrowed_to_those_that_contain_a_product(): void
    {
        $headers = $this->adminHeaders();
        $kaos = $this->product(['name' => 'Kaos']);
        $jaket = $this->product(['name' => 'Jaket']);
        $both = $this->order('Dua barang', 300);
        $onlyJaket = $this->order('Jaket saja', 200);
        $this->order('Kosong', 0);

        foreach ([[$both, $kaos], [$both, $jaket], [$onlyJaket, $jaket]] as [$owner, $product]) {
            OrderItem::query()->create([
                'order_id' => $owner->id,
                'product_id' => $product->id,
                'product_name' => $product->name,
                'unit_price' => 100,
                'quantity' => 1,
                'subtotal' => 100,
            ]);
        }

        $this->getJson("/api/v1/admin/orders?productId={$kaos->id}&range=all", $headers)
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.customerName', 'Dua barang');

        $this->getJson("/api/v1/admin/orders?productId={$jaket->id}&range=all", $headers)
            ->assertJsonCount(2, 'data');

        $this->getJson('/api/v1/admin/orders?productId=01JDZZZZZZZZZZZZZZZZZZZZZZ&range=all', $headers)
            ->assertOk()
            ->assertJsonCount(0, 'data');

        $this->getJson('/api/v1/admin/orders?productId=bukan-ulid', $headers)
            ->assertStatus(422)
            ->assertJsonFragment(['location' => 'query.productId']);
    }

    public function test_the_summary_previews_the_first_item_and_its_cover_photo(): void
    {
        $headers = $this->adminHeaders();
        $order = $this->order('Sari', 500);
        $first = $this->gallery($this->product(['name' => 'Pertama']), ['https://cdn.example.com/a-1.webp', 'https://cdn.example.com/a-2.webp']);
        $second = $this->gallery($this->product(['name' => 'Kedua']), ['https://cdn.example.com/b-1.webp']);
        $bare = $this->order('Tanpa foto', 100);
        $empty = $this->order('Kosong', 0);
        $plain = $this->product(['name' => 'Polos']);

        foreach ([[$order, $first], [$order, $second], [$bare, $plain]] as [$owner, $product]) {
            OrderItem::query()->create([
                'order_id' => $owner->id,
                'product_id' => $product->id,
                'product_name' => $product->name,
                'unit_price' => 100,
                'quantity' => 1,
                'subtotal' => 100,
            ]);
        }

        $rows = collect($this->getJson('/api/v1/admin/orders', $headers)->assertOk()->json('data'))->keyBy('customerName');

        $this->assertSame('Pertama', $rows['Sari']['firstItemName']);
        $this->assertSame('https://cdn.example.com/a-1.webp', $rows['Sari']['firstItemImageUrl']);
        $this->assertSame('Polos', $rows['Tanpa foto']['firstItemName']);
        $this->assertNull($rows['Tanpa foto']['firstItemImageUrl']);
        $this->assertNull($rows['Kosong']['firstItemName']);
        $this->assertNull($rows['Kosong']['firstItemImageUrl']);
        $this->assertSame($empty->id, $rows['Kosong']['id']);
    }
}

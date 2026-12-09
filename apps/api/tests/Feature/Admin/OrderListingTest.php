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
            ->assertJsonPath('data.items.0.quantity', 3);
    }
}

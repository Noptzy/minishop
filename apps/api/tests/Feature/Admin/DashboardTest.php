<?php

namespace Tests\Feature\Admin;

use App\Models\Order;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;
use Tests\Testkit\Fixtures;

final class DashboardTest extends TestCase
{
    use Fixtures, RefreshDatabase;

    private const TIMEZONE = 'Asia/Jakarta';

    protected function setUp(): void
    {
        parent::setUp();

        Carbon::setTestNow(Carbon::parse('2026-12-10 12:00:00', self::TIMEZONE));
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();

        parent::tearDown();
    }

    private function orderOf(array $lines, Carbon $at): Order
    {
        $order = new Order([
            'customer_name' => 'Budi Santoso',
            'customer_phone' => '081234567890',
            'customer_address' => 'Jl. Test No. 1',
            'total' => array_sum(array_map(fn (array $line): int => $line[0]->price * $line[1], $lines)),
        ]);
        $order->created_at = $at->copy()->utc();
        $order->save();

        foreach ($lines as [$product, $quantity]) {
            $order->items()->create([
                'product_id' => $product->id,
                'product_name' => $product->name,
                'unit_price' => $product->price,
                'quantity' => $quantity,
                'subtotal' => $product->price * $quantity,
            ]);
        }

        return $order;
    }

    private function daysAgo(int $days, string $time = '10:00:00'): Carbon
    {
        return Carbon::now(self::TIMEZONE)->subDays($days)->setTimeFromTimeString($time);
    }

    public function test_it_requires_an_admin_token(): void
    {
        $this->getJson('/api/v1/admin/dashboard')->assertStatus(401)->assertJsonPath('code', 'UNAUTHORIZED');
    }

    public function test_an_empty_shop_returns_zero_filled_series_for_every_day(): void
    {
        $response = $this->getJson('/api/v1/admin/dashboard', $this->adminHeaders())->assertOk();

        $response->assertJsonPath('data.range', '30d')
            ->assertJsonCount(30, 'data.daily')
            ->assertJsonPath('data.daily.0.date', '2026-11-11')
            ->assertJsonPath('data.daily.29.date', '2026-12-10')
            ->assertJsonPath('data.totals', ['orders' => 0, 'revenue' => 0, 'itemsSold' => 0, 'averageOrderValue' => 0])
            ->assertJsonPath('data.topProducts', [])
            ->assertJsonPath('data.categories', []);

        foreach ($response->json('data.daily') as $day) {
            $this->assertSame(0, $day['orders']);
            $this->assertSame(0, $day['revenue']);
        }
    }

    public function test_totals_count_only_orders_inside_the_period(): void
    {
        $product = $this->product(['price' => 100000, 'stock' => 50]);
        $this->orderOf([[$product, 2]], $this->daysAgo(1));
        $this->orderOf([[$product, 1]], $this->daysAgo(10));
        $this->orderOf([[$product, 5]], $this->daysAgo(45));

        $this->getJson('/api/v1/admin/dashboard?range=30d', $this->adminHeaders())
            ->assertOk()
            ->assertJsonPath('data.totals', ['orders' => 2, 'revenue' => 300000, 'itemsSold' => 3, 'averageOrderValue' => 150000]);
    }

    public function test_the_previous_period_is_the_same_length_right_before_the_current_one(): void
    {
        $product = $this->product(['price' => 100000, 'stock' => 50]);
        $this->orderOf([[$product, 1]], $this->daysAgo(3));
        $this->orderOf([[$product, 4]], $this->daysAgo(10));
        $this->orderOf([[$product, 2]], $this->daysAgo(13));
        $this->orderOf([[$product, 9]], $this->daysAgo(15));

        $this->getJson('/api/v1/admin/dashboard?range=7d', $this->adminHeaders())
            ->assertOk()
            ->assertJsonPath('data.totals.orders', 1)
            ->assertJsonPath('data.previousTotals.orders', 2)
            ->assertJsonPath('data.previousTotals.revenue', 600000)
            ->assertJsonPath('data.previousTotals.itemsSold', 6);
    }

    public function test_orders_are_bucketed_by_the_jakarta_day_not_the_utc_day(): void
    {
        $product = $this->product(['price' => 50000, 'stock' => 50]);
        $this->orderOf([[$product, 1]], Carbon::parse('2026-12-09 23:30:00', self::TIMEZONE));
        $this->orderOf([[$product, 1]], Carbon::parse('2026-12-10 00:30:00', self::TIMEZONE));

        $daily = collect($this->getJson('/api/v1/admin/dashboard?range=7d', $this->adminHeaders())->json('data.daily'))->keyBy('date');

        $this->assertSame(1, $daily['2026-12-09']['orders']);
        $this->assertSame(1, $daily['2026-12-10']['orders']);
    }

    public function test_best_sellers_are_ranked_by_revenue_and_limited_to_five(): void
    {
        $products = collect(range(1, 7))->map(fn (int $number): Product => $this->product([
            'name' => "Produk {$number}",
            'price' => $number * 10000,
            'stock' => 100,
        ]));

        foreach ($products as $product) {
            $this->orderOf([[$product, 1]], $this->daysAgo(2));
        }

        $top = $this->getJson('/api/v1/admin/dashboard', $this->adminHeaders())->assertOk()->json('data.topProducts');

        $this->assertCount(5, $top);
        $this->assertSame(['Produk 7', 'Produk 6', 'Produk 5', 'Produk 4', 'Produk 3'], array_column($top, 'name'));
        $this->assertSame(70000, $top[0]['revenue']);
    }

    public function test_sales_are_grouped_per_category(): void
    {
        $fashion = $this->product(['category_id' => $this->category('fashion')->id, 'price' => 100000, 'stock' => 50]);
        $gadget = $this->product(['category_id' => $this->category('elektronik')->id, 'price' => 300000, 'stock' => 50]);
        $this->orderOf([[$fashion, 2], [$gadget, 1]], $this->daysAgo(1));

        $categories = $this->getJson('/api/v1/admin/dashboard', $this->adminHeaders())->assertOk()->json('data.categories');

        $this->assertSame(['Elektronik', 'Fashion'], array_column($categories, 'name'));
        $this->assertSame([300000, 200000], array_column($categories, 'revenue'));
        $this->assertSame([1, 2], array_column($categories, 'quantity'));
    }

    public function test_inventory_health_counts_only_active_products(): void
    {
        $this->product(['stock' => 0]);
        $this->product(['stock' => 3]);
        $this->product(['stock' => 5]);
        $this->product(['stock' => 6]);
        $this->product(['stock' => 40]);
        $this->product(['stock' => 0])->delete();

        $this->getJson('/api/v1/admin/dashboard', $this->adminHeaders())
            ->assertOk()
            ->assertJsonPath('data.inventory', [
                'activeProducts' => 5,
                'outOfStock' => 1,
                'lowStock' => 2,
                'healthy' => 2,
                'lowStockThreshold' => 5,
            ]);
    }

    public function test_a_deleted_product_still_counts_in_the_history_of_its_sales(): void
    {
        $product = $this->product(['price' => 100000, 'stock' => 10]);
        $this->orderOf([[$product, 1]], $this->daysAgo(1));
        $product->delete();

        $this->getJson('/api/v1/admin/dashboard', $this->adminHeaders())
            ->assertOk()
            ->assertJsonPath('data.totals.revenue', 100000)
            ->assertJsonPath('data.topProducts.0.name', $product->name);
    }

    public function test_the_range_is_limited_to_the_published_presets(): void
    {
        $headers = $this->adminHeaders();

        foreach (['7d', '30d', '90d'] as $range) {
            $this->getJson("/api/v1/admin/dashboard?range={$range}", $headers)
                ->assertOk()
                ->assertJsonCount((int) $range, 'data.daily');
        }

        foreach (['1d', '365d', 'all', 'custom', 'abc', '0', '-7d', '30'] as $range) {
            $this->getJson("/api/v1/admin/dashboard?range={$range}", $headers)
                ->assertStatus(422)
                ->assertJsonPath('code', 'VALIDATION_FAILED');
        }
    }
}

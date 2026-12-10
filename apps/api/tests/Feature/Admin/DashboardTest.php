<?php

namespace Tests\Feature\Admin;

use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;
use Tests\Testkit\Fixtures;
use Tests\Testkit\SalesFixtures;

final class DashboardTest extends TestCase
{
    use Fixtures, RefreshDatabase, SalesFixtures;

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

    public function test_the_previous_daily_series_covers_the_days_right_before_the_period(): void
    {
        $product = $this->product(['price' => 100000, 'stock' => 50]);
        $this->orderOf([[$product, 1]], $this->daysAgo(6));
        $this->orderOf([[$product, 2]], $this->daysAgo(7));
        $this->orderOf([[$product, 3]], $this->daysAgo(13));
        $this->orderOf([[$product, 4]], $this->daysAgo(14));

        $response = $this->getJson('/api/v1/admin/dashboard?range=7d', $this->adminHeaders())->assertOk();
        $previous = collect($response->json('data.previousDaily'))->keyBy('date');

        $response->assertJsonCount(7, 'data.previousDaily')
            ->assertJsonPath('data.previousDaily.0.date', '2026-11-27')
            ->assertJsonPath('data.previousDaily.6.date', '2026-12-03');
        $this->assertSame(200000, $previous['2026-12-03']['revenue']);
        $this->assertSame(300000, $previous['2026-11-27']['revenue']);
        $this->assertSame(500000, $previous->sum('revenue'));
        $this->assertSame($response->json('data.previousTotals.revenue'), $previous->sum('revenue'));
    }

    public function test_an_empty_previous_period_is_zero_filled(): void
    {
        $response = $this->getJson('/api/v1/admin/dashboard?range=90d', $this->adminHeaders())->assertOk();

        $response->assertJsonCount(90, 'data.previousDaily');
        $this->assertSame(0, collect($response->json('data.previousDaily'))->sum('orders'));
    }

    public function test_best_sellers_carry_their_cover_photo_or_null(): void
    {
        $withPhotos = $this->gallery(
            $this->product(['name' => 'Berfoto', 'price' => 200000, 'stock' => 10]),
            ['https://cdn.example.com/sampul.webp', 'https://cdn.example.com/kedua.webp'],
        );
        $withoutPhotos = $this->product(['name' => 'Tanpa foto', 'price' => 100000, 'stock' => 10]);
        $this->orderOf([[$withPhotos, 1], [$withoutPhotos, 1]], $this->daysAgo(1));

        $top = collect($this->getJson('/api/v1/admin/dashboard', $this->adminHeaders())->assertOk()->json('data.topProducts'))->keyBy('name');

        $this->assertSame('https://cdn.example.com/sampul.webp', $top['Berfoto']['imageUrl']);
        $this->assertNull($top['Tanpa foto']['imageUrl']);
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
            ->assertJsonPath('data.inventory', ['activeProducts' => 5, 'outOfStock' => 1, 'lowStock' => 2, 'healthy' => 2, 'lowStockThreshold' => 5]);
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

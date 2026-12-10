<?php

namespace Tests\Feature\Admin;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;
use Tests\Testkit\Fixtures;
use Tests\Testkit\SalesFixtures;

final class ProductInsightsTest extends TestCase
{
    use Fixtures, RefreshDatabase, SalesFixtures;

    public function test_it_requires_an_admin_token(): void
    {
        $product = $this->product();

        $this->getJson("/api/v1/admin/products/{$product->id}/insights")
            ->assertStatus(401)
            ->assertJsonPath('code', 'UNAUTHORIZED');
    }

    public function test_an_unknown_product_is_not_found(): void
    {
        $this->getJson('/api/v1/admin/products/01JDZZZZZZZZZZZZZZZZZZZZZZ/insights', $this->adminHeaders())
            ->assertStatus(404)
            ->assertJsonPath('code', 'NOT_FOUND');
    }

    public function test_a_product_without_sales_gets_zero_filled_series(): void
    {
        $product = $this->product();

        $this->getJson("/api/v1/admin/products/{$product->id}/insights", $this->adminHeaders())
            ->assertOk()
            ->assertJsonPath('data.productId', $product->id)
            ->assertJsonPath('data.range', '30d')
            ->assertJsonCount(30, 'data.daily')
            ->assertJsonCount(30, 'data.previousDaily')
            ->assertJsonPath('data.daily.29.date', '2026-12-10')
            ->assertJsonPath('data.totals', ['orders' => 0, 'unitsSold' => 0, 'revenue' => 0])
            ->assertJsonPath('data.previousTotals', ['orders' => 0, 'unitsSold' => 0, 'revenue' => 0]);
    }

    public function test_totals_count_only_this_product_inside_each_period(): void
    {
        $kaos = $this->product(['price' => 100000, 'stock' => 100]);
        $other = $this->product(['price' => 999000, 'stock' => 100]);
        $this->orderOf([[$kaos, 2], [$other, 1]], $this->daysAgo(1));
        $this->orderOf([[$kaos, 3]], $this->daysAgo(5));
        $this->orderOf([[$kaos, 4]], $this->daysAgo(9));
        $this->orderOf([[$other, 7]], $this->daysAgo(2));
        $this->orderOf([[$kaos, 6]], $this->daysAgo(30));

        $this->getJson("/api/v1/admin/products/{$kaos->id}/insights?range=7d", $this->adminHeaders())
            ->assertOk()
            ->assertJsonPath('data.range', '7d')
            ->assertJsonCount(7, 'data.daily')
            ->assertJsonPath('data.totals', ['orders' => 2, 'unitsSold' => 5, 'revenue' => 500000])
            ->assertJsonPath('data.previousTotals', ['orders' => 1, 'unitsSold' => 4, 'revenue' => 400000]);
    }

    public function test_daily_series_buckets_by_the_jakarta_day_and_counts_each_order_once(): void
    {
        $product = $this->product(['price' => 50000, 'stock' => 100]);
        $this->orderOf([[$product, 3], [$this->product(['price' => 1000, 'stock' => 9]), 1]], Carbon::parse('2026-12-09 23:30:00', self::TIMEZONE));
        $this->orderOf([[$product, 1]], Carbon::parse('2026-12-10 00:30:00', self::TIMEZONE));
        $this->orderOf([[$product, 1]], $this->daysAgo(8));

        $response = $this->getJson("/api/v1/admin/products/{$product->id}/insights?range=7d", $this->adminHeaders())->assertOk();
        $daily = collect($response->json('data.daily'))->keyBy('date');
        $previous = collect($response->json('data.previousDaily'))->keyBy('date');

        $this->assertSame(['date' => '2026-12-09', 'orders' => 1, 'unitsSold' => 3, 'revenue' => 150000], $daily['2026-12-09']);
        $this->assertSame(1, $daily['2026-12-10']['orders']);
        $this->assertSame(1, $previous['2026-12-02']['orders']);
        $this->assertSame($response->json('data.totals.revenue'), $daily->sum('revenue'));
    }

    public function test_a_deleted_product_still_shows_its_sales_history(): void
    {
        $product = $this->product(['price' => 100000, 'stock' => 10]);
        $this->orderOf([[$product, 1]], $this->daysAgo(1));
        $product->delete();

        $this->getJson("/api/v1/admin/products/{$product->id}/insights", $this->adminHeaders())
            ->assertOk()
            ->assertJsonPath('data.totals.revenue', 100000);
    }

    public function test_the_range_is_limited_to_the_published_presets(): void
    {
        $product = $this->product();
        $headers = $this->adminHeaders();

        foreach (['1d', '365d', 'all', 'custom', '', '7'] as $range) {
            $this->getJson("/api/v1/admin/products/{$product->id}/insights?range={$range}", $headers)
                ->assertStatus(422)
                ->assertJsonPath('code', 'VALIDATION_FAILED');
        }
    }
}

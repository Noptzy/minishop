<?php

namespace Tests\Feature\Admin;

use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;
use Tests\Testkit\Fixtures;
use Tests\Testkit\SalesFixtures;

final class DashboardInsightsTest extends TestCase
{
    use Fixtures, RefreshDatabase, SalesFixtures;

    protected function setUp(): void
    {
        parent::setUp();
        $this->freezeAtNoonInJakarta();
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function dashboard(string $range = '30d'): array
    {
        return $this->getJson("/api/v1/admin/dashboard?range={$range}", $this->adminHeaders())
            ->assertOk()
            ->json('data');
    }

    private function cell(array $heatmap, int $weekday, int $slot): int
    {
        foreach ($heatmap as $cell) {
            if ($cell['weekday'] === $weekday && $cell['slot'] === $slot) {
                return $cell['orders'];
            }
        }

        $this->fail("no cell for weekday {$weekday} slot {$slot}");
    }

    public function test_the_heatmap_is_a_full_grid_of_zeros_for_an_empty_shop(): void
    {
        $heatmap = $this->dashboard()['heatmap'];

        $this->assertCount(42, $heatmap);
        $this->assertSame(0, array_sum(array_column($heatmap, 'orders')));
        $this->assertSame([1, 1, 1, 1, 1, 1], array_column(array_slice($heatmap, 0, 6), 'weekday'));
        $this->assertSame([0, 1, 2, 3, 4, 5], array_column(array_slice($heatmap, 0, 6), 'slot'));
        $this->assertSame(7, max(array_column($heatmap, 'weekday')));
    }

    public function test_orders_land_in_the_weekday_and_four_hour_slot_of_the_report_timezone(): void
    {
        $product = $this->product(['stock' => 50]);
        $this->orderOf([[$product, 1]], Carbon::parse('2026-12-07 03:59:00', self::TIMEZONE));
        $this->orderOf([[$product, 1]], Carbon::parse('2026-12-07 04:00:00', self::TIMEZONE));
        $this->orderOf([[$product, 1]], Carbon::parse('2026-12-07 04:30:00', self::TIMEZONE));
        $this->orderOf([[$product, 1]], Carbon::parse('2026-12-06 23:59:00', self::TIMEZONE));

        $heatmap = $this->dashboard()['heatmap'];

        $this->assertSame(1, $this->cell($heatmap, 1, 0));
        $this->assertSame(2, $this->cell($heatmap, 1, 1));
        $this->assertSame(1, $this->cell($heatmap, 7, 5));
        $this->assertSame(4, array_sum(array_column($heatmap, 'orders')));
    }

    public function test_a_late_night_jakarta_order_keeps_its_local_day_even_though_utc_is_already_tomorrow(): void
    {
        $product = $this->product(['stock' => 50]);
        $this->orderOf([[$product, 1]], Carbon::parse('2026-12-09 23:30:00', self::TIMEZONE));

        $heatmap = $this->dashboard()['heatmap'];

        $this->assertSame(1, $this->cell($heatmap, 3, 5));
        $this->assertSame(0, $this->cell($heatmap, 4, 5));
    }

    public function test_the_heatmap_ignores_orders_outside_the_period(): void
    {
        $product = $this->product(['stock' => 50]);
        $this->orderOf([[$product, 1]], $this->daysAgo(45));

        $this->assertSame(0, array_sum(array_column($this->dashboard('30d')['heatmap'], 'orders')));
        $this->assertSame(1, array_sum(array_column($this->dashboard('90d')['heatmap'], 'orders')));
    }

    public function test_ratings_are_zero_without_reviews_and_have_no_average(): void
    {
        $ratings = $this->dashboard()['ratings'];

        $this->assertSame(0, $ratings['total']);
        $this->assertNull($ratings['average']);
        $this->assertSame([5, 4, 3, 2, 1], array_column($ratings['distribution'], 'stars'));
        $this->assertSame(0, array_sum(array_column($ratings['distribution'], 'count')));
    }

    public function test_ratings_count_every_star_and_average_to_one_decimal(): void
    {
        $product = $this->product();
        foreach ([5, 5, 4, 1] as $stars) {
            $this->review($product, $stars);
        }

        $ratings = $this->dashboard()['ratings'];

        $this->assertSame(4, $ratings['total']);
        $this->assertSame(3.8, $ratings['average']);
        $this->assertSame([2, 1, 0, 0, 1], array_column($ratings['distribution'], 'count'));
    }

    public function test_the_funnel_narrows_from_active_to_available_to_sold_to_reviewed(): void
    {
        $sellerWithReview = $this->product(['stock' => 10]);
        $sellerWithoutReview = $this->product(['stock' => 10]);
        $this->product(['stock' => 10]);
        $this->product(['stock' => 0]);
        $soldOutButSold = $this->product(['stock' => 0]);
        $this->review($sellerWithReview, 5);
        $this->orderOf([[$sellerWithReview, 1]], $this->daysAgo(2));
        $this->orderOf([[$sellerWithoutReview, 1]], $this->daysAgo(3));
        $this->orderOf([[$soldOutButSold, 1]], $this->daysAgo(4));

        $funnel = $this->dashboard()['funnel'];

        $this->assertSame(['active', 'available', 'sold', 'reviewed'], array_column($funnel, 'stage'));
        $this->assertSame([5, 3, 2, 1], array_column($funnel, 'count'));
    }

    public function test_the_funnel_only_counts_sales_inside_the_period_and_skips_deleted_products(): void
    {
        $old = $this->product(['stock' => 5]);
        $deleted = $this->product(['stock' => 5]);
        $this->orderOf([[$old, 1]], $this->daysAgo(45));
        $this->orderOf([[$deleted, 1]], $this->daysAgo(1));
        $deleted->delete();

        $this->assertSame([1, 1, 0, 0], array_column($this->dashboard('30d')['funnel'], 'count'));
        $this->assertSame([1, 1, 1, 0], array_column($this->dashboard('90d')['funnel'], 'count'));
    }

    public function test_the_funnel_is_zero_for_an_empty_catalog(): void
    {
        $this->assertSame([0, 0, 0, 0], array_column($this->dashboard()['funnel'], 'count'));
        $this->assertSame(0, Product::query()->count());
    }

    public function test_top_products_carry_the_category_the_revenue_flows_from_even_after_the_product_is_deleted(): void
    {
        $fashion = $this->category('fashion');
        $shirt = $this->product(['category_id' => $fashion->id, 'price' => 100000, 'stock' => 20]);
        $this->orderOf([[$shirt, 2]], $this->daysAgo(1));
        $shirt->delete();

        $top = $this->dashboard()['topProducts'];

        $this->assertCount(1, $top);
        $this->assertSame($fashion->id, $top[0]['categoryId']);
    }
}

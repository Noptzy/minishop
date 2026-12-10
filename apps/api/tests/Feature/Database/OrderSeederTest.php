<?php

namespace Tests\Feature\Database;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Database\Seeders\CategorySeeder;
use Database\Seeders\OrderSeeder;
use Database\Seeders\ProductSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

final class OrderSeederTest extends TestCase
{
    use RefreshDatabase;

    private const DAYS = 45;

    private function seedShop(): void
    {
        $this->seed([CategorySeeder::class, ProductSeeder::class, OrderSeeder::class]);
    }

    public function test_it_creates_a_believable_history_of_orders(): void
    {
        $this->seedShop();

        $this->assertGreaterThan(30, Order::query()->count());
        $this->assertGreaterThanOrEqual(now()->subDays(self::DAYS + 1), Order::query()->min('created_at'));
        $this->assertLessThanOrEqual(now(), Order::query()->max('created_at'));
    }

    public function test_every_order_total_equals_the_sum_of_its_lines(): void
    {
        $this->seedShop();

        foreach (Order::query()->with('items')->get() as $order) {
            $this->assertGreaterThan(0, $order->items->count());
            $this->assertSame($order->items->sum('subtotal'), $order->total);

            foreach ($order->items as $item) {
                $this->assertSame($item->unit_price * $item->quantity, $item->subtotal);
            }
        }
    }

    public function test_stock_never_goes_negative_and_matches_what_was_sold(): void
    {
        $this->seedShop();

        $seededStock = collect((new \ReflectionClass(ProductSeeder::class))->getConstant('PRODUCTS'))
            ->mapWithKeys(fn (array $row): array => [$row[1] => $row[3]]);

        foreach (Product::query()->get() as $product) {
            $sold = (int) OrderItem::query()->where('product_id', $product->id)->sum('quantity');

            $this->assertGreaterThanOrEqual(0, $product->stock, $product->name);
            $this->assertSame($seededStock[$product->name] - $sold, $product->stock, $product->name);
        }
    }

    public function test_most_of_the_catalog_stays_in_stock_so_the_dashboard_looks_healthy(): void
    {
        $this->seedShop();

        $this->assertLessThanOrEqual(2, Product::query()->where('stock', 0)->count());
        $this->assertGreaterThanOrEqual(6, Product::query()->where('stock', '>', 5)->count());
    }

    public function test_running_it_again_does_not_duplicate_anything(): void
    {
        $this->seedShop();

        $orders = Order::query()->count();
        $stock = Product::query()->sum('stock');

        $this->seed(OrderSeeder::class);

        $this->assertSame($orders, Order::query()->count());
        $this->assertEquals($stock, Product::query()->sum('stock'));
    }

    public function test_it_does_nothing_when_there_are_no_products(): void
    {
        $this->seed(OrderSeeder::class);

        $this->assertSame(0, Order::query()->count());
    }
}

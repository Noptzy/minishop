<?php

namespace Tests\Concurrency;

use App\Models\AuditLog;
use App\Models\IdempotencyKey;
use App\Models\Order;
use App\Models\OrderItem;
use Closure;
use Illuminate\Foundation\Testing\DatabaseTruncation;
use Illuminate\Support\Facades\Concurrency;
use Illuminate\Support\Str;
use Tests\TestCase;
use Tests\Testkit\ConcurrentActions;
use Tests\Testkit\Fixtures;

final class CheckoutConcurrencyTest extends TestCase
{
    use DatabaseTruncation, Fixtures;

    private static function checkoutTask(array $items, string $key): Closure
    {
        return static fn (): array => ConcurrentActions::checkout($items, $key);
    }

    private static function adjustTask(string $adminId, string $productId, int $delta): Closure
    {
        return static fn (): array => ConcurrentActions::adjustStock($adminId, $productId, $delta);
    }

    private static function lines(string ...$productIds): array
    {
        return array_map(
            static fn (string $productId): array => ['productId' => $productId, 'quantity' => 1],
            $productIds,
        );
    }

    private function outcomes(array $results): array
    {
        $counts = array_count_values(array_column($results, 'outcome'));
        ksort($counts);

        return $counts;
    }

    public function test_twenty_simultaneous_buyers_of_five_units_sell_exactly_five(): void
    {
        $product = $this->product(['stock' => 5]);
        $tasks = [];

        for ($buyer = 1; $buyer <= 20; $buyer++) {
            $tasks[] = self::checkoutTask(self::lines($product->id), "buyer-key-{$buyer}-".Str::random(8));
        }

        $results = Concurrency::run($tasks);

        $this->assertSame(['VALIDATION_FAILED' => 15, 'created' => 5], $this->outcomes($results));
        $this->assertSame(0, $product->fresh()->stock);
        $this->assertSame(5, Order::query()->count());
        $this->assertSame(5, (int) OrderItem::query()->sum('quantity'));
    }

    public function test_ten_simultaneous_requests_with_one_key_create_a_single_order(): void
    {
        $product = $this->product(['stock' => 5]);
        $tasks = [];

        for ($attempt = 1; $attempt <= 10; $attempt++) {
            $tasks[] = self::checkoutTask(self::lines($product->id), 'shared-key-0001');
        }

        $results = Concurrency::run($tasks);

        $this->assertSame(['created' => 1, 'replayed' => 9], $this->outcomes($results));
        $this->assertCount(1, array_unique(array_column($results, 'resourceId')));
        $this->assertSame(1, Order::query()->count());
        $this->assertSame(1, IdempotencyKey::query()->count());
        $this->assertSame(4, $product->fresh()->stock);
    }

    public function test_opposite_line_orders_do_not_deadlock(): void
    {
        $first = $this->product(['stock' => 5]);
        $second = $this->product(['stock' => 5]);
        $tasks = [];

        for ($buyer = 1; $buyer <= 12; $buyer++) {
            $lines = $buyer % 2 === 0
                ? self::lines($first->id, $second->id)
                : self::lines($second->id, $first->id);

            $tasks[] = self::checkoutTask($lines, "mixed-key-{$buyer}-".Str::random(8));
        }

        $results = Concurrency::run($tasks);

        $this->assertSame(['VALIDATION_FAILED' => 7, 'created' => 5], $this->outcomes($results));
        $this->assertSame(0, $first->fresh()->stock);
        $this->assertSame(0, $second->fresh()->stock);
    }

    public function test_simultaneous_stock_adjustments_keep_the_counter_exact(): void
    {
        $admin = $this->admin();
        $product = $this->product(['stock' => 0]);
        $tasks = [];

        for ($worker = 1; $worker <= 10; $worker++) {
            $tasks[] = self::adjustTask($admin->id, $product->id, 1);
        }

        $results = Concurrency::run($tasks);

        $this->assertSame(['adjusted' => 10], $this->outcomes($results));
        $this->assertSame(10, $product->fresh()->stock);
        $this->assertSame(10, AuditLog::query()->where('action', 'stock_adjusted')->count());
    }

    public function test_checkouts_racing_with_removals_never_oversell(): void
    {
        $admin = $this->admin();
        $product = $this->product(['stock' => 6]);
        $tasks = [];

        for ($buyer = 1; $buyer <= 8; $buyer++) {
            $tasks[] = self::checkoutTask(self::lines($product->id), "race-key-{$buyer}-".Str::random(8));
        }

        for ($worker = 1; $worker <= 4; $worker++) {
            $tasks[] = self::adjustTask($admin->id, $product->id, -1);
        }

        $outcomes = $this->outcomes(Concurrency::run($tasks));
        $sold = $outcomes['created'] ?? 0;
        $removed = $outcomes['adjusted'] ?? 0;

        $this->assertGreaterThanOrEqual(0, $product->fresh()->stock);
        $this->assertSame(6 - $sold - $removed, $product->fresh()->stock);
        $this->assertSame($sold, Order::query()->count());
    }
}

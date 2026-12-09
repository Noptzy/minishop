<?php

namespace Tests\Concurrency;

use App\Models\IdempotencyKey;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Database\Connection;
use Illuminate\Database\Events\QueryExecuted;
use Illuminate\Foundation\Testing\DatabaseTruncation;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;
use Tests\Testkit\Fixtures;

final class DatabaseFailureTest extends TestCase
{
    use DatabaseTruncation, Fixtures;

    private const TERMINATION_WAIT_MS = 2000;

    private const LOCK_WAIT_LIMIT_MS = 300;

    private function secondConnection(): Connection
    {
        config(['database.connections.second' => config('database.connections.pgsql')]);

        return DB::connection('second');
    }

    private function items(string $productId, int $quantity): array
    {
        return [['productId' => $productId, 'quantity' => $quantity]];
    }

    private function assertNothingWasWritten(): void
    {
        $this->assertSame(0, Order::query()->count());
        $this->assertSame(0, OrderItem::query()->count());
        $this->assertSame(0, IdempotencyKey::query()->count());
    }

    private function killTheConnectionOnceStockIsReserved(): void
    {
        $victim = (int) DB::selectOne('SELECT pg_backend_pid() AS pid')->pid;
        $killer = $this->secondConnection();
        $armed = true;

        DB::listen(function (QueryExecuted $query) use (&$armed, $killer, $victim): void {
            if ($armed && $query->connectionName === 'pgsql' && str_starts_with($query->sql, 'UPDATE products SET stock')) {
                $armed = false;
                $killer->selectOne('SELECT pg_terminate_backend(?, ?) AS terminated', [$victim, self::TERMINATION_WAIT_MS]);
            }
        });
    }

    public function test_a_connection_killed_in_the_middle_of_checkout_leaves_nothing_behind(): void
    {
        $product = $this->product(['stock' => 5]);
        $this->killTheConnectionOnceStockIsReserved();

        $this->checkout($this->items($product->id, 2), 'killed-key-0001')
            ->assertStatus(503)
            ->assertJsonPath('code', 'UNAVAILABLE');

        DB::purge('pgsql');

        $this->assertNothingWasWritten();
        $this->assertSame(5, $product->fresh()->stock);
    }

    public function test_the_same_key_succeeds_once_after_the_killed_attempt(): void
    {
        $product = $this->product(['stock' => 5]);
        $this->killTheConnectionOnceStockIsReserved();

        $this->checkout($this->items($product->id, 2), 'retry-key-0001')->assertStatus(503);
        DB::purge('pgsql');

        $this->checkout($this->items($product->id, 2), 'retry-key-0001')->assertCreated();
        $this->checkout($this->items($product->id, 2), 'retry-key-0001')
            ->assertCreated()
            ->assertHeader('Idempotent-Replayed', 'true');

        $this->assertSame(1, Order::query()->count());
        $this->assertSame(3, $product->fresh()->stock);
    }

    public function test_a_product_row_held_by_another_transaction_times_out_as_unavailable(): void
    {
        $product = $this->product(['stock' => 5]);
        $holder = $this->secondConnection();
        $holder->beginTransaction();
        $holder->update('UPDATE products SET stock = stock WHERE id = ?', [$product->id]);
        DB::unprepared('SET statement_timeout = '.self::LOCK_WAIT_LIMIT_MS);

        try {
            $this->checkout($this->items($product->id, 1), 'locked-key-0001')
                ->assertStatus(503)
                ->assertHeader('Retry-After', '1')
                ->assertJsonPath('code', 'UNAVAILABLE');
        } finally {
            $holder->rollBack();
            DB::purge('pgsql');
        }

        $this->assertNothingWasWritten();
        $this->assertSame(5, $product->fresh()->stock);
    }

    public function test_the_same_key_succeeds_once_the_lock_is_gone(): void
    {
        $product = $this->product(['stock' => 5]);
        $holder = $this->secondConnection();
        $holder->beginTransaction();
        $holder->update('UPDATE products SET stock = stock WHERE id = ?', [$product->id]);
        DB::unprepared('SET statement_timeout = '.self::LOCK_WAIT_LIMIT_MS);

        $this->checkout($this->items($product->id, 1), 'unlock-key-0001')->assertStatus(503);

        $holder->rollBack();
        DB::purge('pgsql');

        $this->checkout($this->items($product->id, 1), 'unlock-key-0001')->assertCreated();

        $this->assertSame(1, Order::query()->count());
        $this->assertSame(4, $product->fresh()->stock);
    }
}

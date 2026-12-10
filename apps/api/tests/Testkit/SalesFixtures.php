<?php

namespace Tests\Testkit;

use App\Models\Order;
use Illuminate\Support\Carbon;

trait SalesFixtures
{
    private const TIMEZONE = 'Asia/Jakarta';

    protected function setUpSalesFixtures(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-12-10 12:00:00', self::TIMEZONE));
    }

    protected function tearDownSalesFixtures(): void
    {
        Carbon::setTestNow();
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
}

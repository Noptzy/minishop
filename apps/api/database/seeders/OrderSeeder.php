<?php

namespace Database\Seeders;

use App\Models\Order;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class OrderSeeder extends Seeder
{
    private const DAYS = 45;

    private const RANDOM_SEED = 20261209;

    private const OPENING_HOUR = 8;

    private const CLOSING_HOUR = 21;

    private const SMALL_STOCK = 8;

    private const KEEP_SHARE = 0.3;

    private const CUSTOMERS = [
        ['Budi Santoso', '081234567801', 'Jl. Merdeka No. 12, Jakarta Pusat'],
        ['Siti Rahmawati', '081234567802', 'Jl. Melati No. 5, Bandung'],
        ['Agus Prasetyo', '081234567803', 'Jl. Pahlawan No. 88, Surabaya'],
        ['Dewi Lestari', '081234567804', 'Perum Griya Asri Blok C3, Semarang'],
        ['Rizky Ramadhan', '081234567805', 'Jl. Diponegoro No. 21, Yogyakarta'],
        ['Putri Ayu Wulandari', '081234567806', 'Jl. Sudirman No. 7, Medan'],
        ['Hendra Gunawan', '081234567807', 'Jl. Gajah Mada No. 31, Denpasar'],
        ['Nur Aini', '081234567808', 'Jl. Veteran No. 9, Malang'],
        ['Fajar Nugroho', '081234567809', 'Jl. Ahmad Yani No. 45, Makassar'],
        ['Maya Anggraini', '081234567810', 'Jl. Kenanga No. 3, Palembang'],
        ['Dimas Saputra', '081234567811', 'Jl. Cendana No. 17, Bekasi'],
        ['Rina Marlina', '081234567812', 'Jl. Mawar No. 26, Depok'],
    ];

    private const POPULARITY = [
        'Kaos Katun Premium Polos' => 10,
        'Power Bank 20.000 mAh' => 8,
        'Headphone Nirkabel Bass Pro' => 6,
        'Matras Yoga Anti Slip 8 mm' => 6,
        'Blender Portable 600 ml' => 5,
        'Jaket Bomber Waterproof' => 4,
        'Set Pisau Dapur Stainless 5 Pcs' => 4,
        'Smartwatch Fit Series 3' => 3,
        'Sepatu Sneakers Canvas' => 3,
        'Dumbbell Adjustable 10 kg' => 2,
    ];

    private array $floors = [];

    public function run(): void
    {
        if (Order::query()->exists()) {
            return;
        }

        $products = Product::query()->get()->keyBy('name');
        $this->floors = $products->map(fn (Product $product): int => $product->stock <= self::SMALL_STOCK
            ? 0
            : (int) ceil($product->stock * self::KEEP_SHARE))->all();

        if ($products->isEmpty()) {
            return;
        }

        mt_srand(self::RANDOM_SEED);

        DB::transaction(function () use ($products): void {
            for ($daysAgo = self::DAYS - 1; $daysAgo >= 0; $daysAgo--) {
                foreach (range(1, $this->ordersOn($daysAgo)) as $ignored) {
                    $this->placeOrder($products->all(), $this->moment($daysAgo));
                }
            }
        });
    }

    private function ordersOn(int $daysAgo): int
    {
        $date = now((string) config('minishop.report_timezone'))->subDays($daysAgo);
        $weekend = $date->isWeekend() ? 1 : 0;
        $momentum = $daysAgo < 14 ? 1 : 0;

        return mt_rand(0, 1) + $weekend + $momentum;
    }

    private function moment(int $daysAgo): Carbon
    {
        $moment = now((string) config('minishop.report_timezone'))
            ->subDays($daysAgo)
            ->setTime(mt_rand(self::OPENING_HOUR, self::CLOSING_HOUR), mt_rand(0, 59), mt_rand(0, 59))
            ->utc();

        return $moment->isFuture() ? now()->subMinutes(mt_rand(1, 120)) : $moment;
    }

    private function placeOrder(array $products, Carbon $at): void
    {
        $lines = [];

        foreach ($this->pickProducts($products) as $product) {
            $quantity = mt_rand(1, $product->price < 200000 ? 3 : 2);
            $reserved = Product::query()
                ->whereKey($product->id)
                ->where('stock', '>=', $quantity + $this->floors[$product->name])
                ->update([
                    'stock' => DB::raw('stock - '.$quantity),
                    'sold_count' => DB::raw('sold_count + '.$quantity),
                ]);

            if ($reserved === 1) {
                $lines[] = [$product, $quantity];
            }
        }

        if ($lines === []) {
            return;
        }

        [$name, $phone, $address] = self::CUSTOMERS[mt_rand(0, count(self::CUSTOMERS) - 1)];

        $order = new Order([
            'customer_name' => $name,
            'customer_phone' => $phone,
            'customer_address' => $address,
            'total' => array_sum(array_map(fn (array $line): int => $line[0]->price * $line[1], $lines)),
        ]);
        $order->created_at = $at;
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
    }

    private function pickProducts(array $products): array
    {
        $count = mt_rand(1, 2);
        $picked = [];

        while (count($picked) < $count && count($picked) < count($products)) {
            $name = $this->weightedName();
            $picked[$name] = $products[$name];
        }

        return array_values($picked);
    }

    private function weightedName(): string
    {
        $roll = mt_rand(1, array_sum(self::POPULARITY));

        foreach (self::POPULARITY as $name => $weight) {
            $roll -= $weight;

            if ($roll <= 0) {
                return $name;
            }
        }

        return array_key_first(self::POPULARITY);
    }
}

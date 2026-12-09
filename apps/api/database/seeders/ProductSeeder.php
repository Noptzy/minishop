<?php

namespace Database\Seeders;

use App\Actions\Products\SyncProductImages;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ProductSeeder extends Seeder
{
    private const IMAGES_PER_PRODUCT = 3;

    private const PRODUCTS = [
        ['elektronik', 'Headphone Nirkabel Bass Pro', 'Headphone bluetooth dengan noise cancelling dan baterai 30 jam.', 349000, 25],
        ['elektronik', 'Power Bank 20.000 mAh', 'Power bank fast charging 22,5 W dengan dua port USB dan satu USB-C.', 275000, 40],
        ['elektronik', 'Smartwatch Fit Series 3', 'Jam pintar pemantau detak jantung, tidur, dan 20 mode olahraga.', 899000, 12],
        ['fashion', 'Kaos Katun Premium Polos', 'Kaos katun combed 30s yang adem, tidak mudah melar, tersedia banyak warna.', 89000, 120],
        ['fashion', 'Jaket Bomber Waterproof', 'Jaket bomber tahan air dengan lapisan dalam fleece yang hangat.', 459000, 30],
        ['fashion', 'Sepatu Sneakers Canvas', 'Sneakers kanvas ringan dengan sol karet yang nyaman untuk harian.', 329000, 8],
        ['rumah-tangga', 'Blender Portable 600 ml', 'Blender mini USB isi ulang untuk jus dan smoothie, mudah dibawa.', 199000, 50],
        ['rumah-tangga', 'Set Pisau Dapur Stainless 5 Pcs', 'Lima pisau stainless tajam lengkap dengan balok penyimpan kayu.', 249000, 20],
        ['olahraga', 'Matras Yoga Anti Slip 8 mm', 'Matras yoga tebal 8 mm dengan permukaan anti selip dan tali pengikat.', 159000, 35],
        ['olahraga', 'Dumbbell Adjustable 10 kg', 'Dumbbell dengan beban yang dapat diatur dari 2 sampai 10 kg.', 379000, 5],
    ];

    public function run(): void
    {
        $images = app(SyncProductImages::class);

        foreach (self::PRODUCTS as [$categorySlug, $name, $description, $price, $stock]) {
            $category = Category::query()->where('slug', $categorySlug)->firstOrFail();

            $product = Product::query()->firstOrCreate(['name' => $name], [
                'category_id' => $category->id,
                'description' => $description,
                'price' => $price,
                'stock' => $stock,
                'version' => 1,
            ]);

            if ($product->wasRecentlyCreated) {
                $images->execute($product, $this->imageUrls($name));
            }
        }
    }

    private function imageUrls(string $name): array
    {
        $base = rtrim((string) config('app.url'), '/').'/images/products/'.Str::slug($name);

        return array_map(
            fn (int $number): string => "{$base}-{$number}.webp",
            range(1, self::IMAGES_PER_PRODUCT),
        );
    }
}

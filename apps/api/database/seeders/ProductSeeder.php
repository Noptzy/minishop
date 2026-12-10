<?php

namespace Database\Seeders;

use App\Actions\Products\SyncProductImages;
use App\Models\Category;
use App\Models\Product;
use Database\Seeders\Data\ProductDescriptions;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ProductSeeder extends Seeder
{
    private const IMAGES_PER_PRODUCT = 3;

    private const PRODUCTS = [
        ['elektronik', 'Headphone Nirkabel Bass Pro', 349000, 25],
        ['elektronik', 'Power Bank 20.000 mAh', 275000, 40],
        ['elektronik', 'Smartwatch Fit Series 3', 899000, 12],
        ['fashion', 'Kaos Katun Premium Polos', 89000, 120],
        ['fashion', 'Jaket Bomber Waterproof', 459000, 30],
        ['fashion', 'Sepatu Sneakers Canvas', 329000, 8],
        ['rumah-tangga', 'Blender Portable 600 ml', 199000, 50],
        ['rumah-tangga', 'Set Pisau Dapur Stainless 5 Pcs', 249000, 20],
        ['olahraga', 'Matras Yoga Anti Slip 8 mm', 159000, 35],
        ['olahraga', 'Dumbbell Adjustable 10 kg', 379000, 5],
    ];

    public function run(): void
    {
        $images = app(SyncProductImages::class);

        foreach (self::PRODUCTS as [$categorySlug, $name, $price, $stock]) {
            $category = Category::query()->where('slug', $categorySlug)->firstOrFail();

            $product = Product::query()->firstOrCreate(['name' => $name], [
                'category_id' => $category->id,
                'description' => ProductDescriptions::for($name),
                'price' => $price,
                'stock' => $stock,
                'version' => 1,
            ]);

            if ($product->wasRecentlyCreated) {
                $images->execute($product, $this->imageUrls($name));

                continue;
            }

            $this->upgradeUntouchedDescription($product);
        }
    }

    private function upgradeUntouchedDescription(Product $product): void
    {
        if (! ProductDescriptions::isUntouched($product->name, $product->description)) {
            return;
        }

        Product::query()->whereKey($product->id)->update([
            'description' => ProductDescriptions::for($product->name),
        ]);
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

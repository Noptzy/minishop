<?php

namespace Tests\Testkit;

use App\Actions\Products\SyncProductImages;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductReview;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;

trait Fixtures
{
    protected function category(string $slug = 'elektronik'): Category
    {
        return Category::query()->firstOrCreate(['slug' => $slug], ['name' => Str::headline($slug)]);
    }

    protected function product(array $attributes = []): Product
    {
        return Product::query()->create($attributes + [
            'category_id' => $this->category()->id,
            'name' => 'Produk '.Str::random(10),
            'description' => 'Deskripsi produk',
            'price' => 100000,
            'stock' => 10,
            'version' => 1,
        ]);
    }

    protected function gallery(Product $product, array $urls): Product
    {
        app(SyncProductImages::class)->execute($product, $urls);

        return $product;
    }

    protected function imageUrls(int $count, string $prefix = 'https://cdn.example.com/photo'): array
    {
        return array_map(fn (int $number): string => "{$prefix}-{$number}.webp", range(1, $count));
    }

    protected function productPayload(array $overrides = []): array
    {
        return $overrides + [
            'name' => 'Meja Lipat',
            'description' => 'Meja lipat aluminium',
            'price' => 250000,
            'categoryId' => $this->category()->id,
            'imageUrls' => ['https://cdn.example.com/meja-1.webp'],
        ];
    }

    protected function review(Product $product, int $rating = 5, array $attributes = []): ProductReview
    {
        $review = new ProductReview($attributes + [
            'product_id' => $product->id,
            'author_name' => 'Budi S.',
            'rating' => $rating,
            'comment' => 'Bagus sekali',
        ]);
        $review->save();

        Product::query()->whereKey($product->id)->update([
            'rating_count' => DB::raw('rating_count + 1'),
            'rating_sum' => DB::raw('rating_sum + '.$rating),
        ]);

        return $review;
    }

    protected function postReview(Product|string $product, array $payload = [], ?string $key = null): TestResponse
    {
        $id = $product instanceof Product ? $product->id : $product;

        return $this->postJson("/api/v1/products/{$id}/reviews", $payload + [
            'authorName' => 'Siti Rahmawati',
            'rating' => 5,
            'comment' => 'Barang bagus dan sesuai deskripsi.',
        ], ['Idempotency-Key' => $key ?? (string) Str::uuid()]);
    }

    protected function admin(): User
    {
        return User::factory()->create();
    }

    protected function adminHeaders(?User $admin = null): array
    {
        $token = ($admin ?? $this->admin())->createToken('test', ['*'], now()->addHour())->plainTextToken;

        return ['Authorization' => 'Bearer '.$token];
    }

    protected function checkout(array $items, ?string $key = null, array $overrides = []): TestResponse
    {
        return $this->postJson('/api/v1/orders', $overrides + [
            'customerName' => 'Budi Santoso',
            'customerPhone' => '081234567890',
            'customerAddress' => 'Jl. Merdeka No. 1, Jakarta',
            'items' => $items,
        ], ['Idempotency-Key' => $key ?? (string) Str::uuid()]);
    }
}

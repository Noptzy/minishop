<?php

namespace Tests\Feature\Database;

use App\Models\Product;
use App\Models\ProductImage;
use Database\Seeders\CategorySeeder;
use Database\Seeders\ProductSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

final class ProductSeederTest extends TestCase
{
    use RefreshDatabase;

    private const SEEDED_PRODUCTS = 10;

    private const IMAGES_PER_PRODUCT = 3;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed([CategorySeeder::class, ProductSeeder::class]);
    }

    public function test_every_product_is_seeded_with_a_gallery(): void
    {
        $this->assertSame(self::SEEDED_PRODUCTS, Product::query()->count());

        foreach (Product::query()->with('images')->get() as $product) {
            $this->assertCount(self::IMAGES_PER_PRODUCT, $product->images, $product->name);
        }
    }

    public function test_every_seeded_image_is_a_webp_link_to_a_file_that_exists(): void
    {
        foreach (ProductImage::query()->pluck('url') as $url) {
            $this->assertMatchesRegularExpression('#^https?://[^/]+/images/products/[a-z0-9-]+\.webp$#', $url);
            $this->assertFileExists(public_path(parse_url($url, PHP_URL_PATH)), $url);
        }
    }

    public function test_every_seeded_image_file_really_is_webp(): void
    {
        foreach (ProductImage::query()->pluck('url') as $url) {
            $header = (string) file_get_contents(public_path(parse_url($url, PHP_URL_PATH)), length: 12);

            $this->assertSame('RIFF', substr($header, 0, 4), $url);
            $this->assertSame('WEBP', substr($header, 8, 4), $url);
        }
    }

    public function test_no_two_products_share_a_photo(): void
    {
        $urls = ProductImage::query()->pluck('url')->all();

        $this->assertSame(count($urls), count(array_unique($urls)));
    }

    public function test_seeding_again_changes_nothing(): void
    {
        $this->seed(ProductSeeder::class);

        $this->assertSame(self::SEEDED_PRODUCTS, Product::query()->count());
        $this->assertSame(self::SEEDED_PRODUCTS * self::IMAGES_PER_PRODUCT, ProductImage::query()->count());
    }

    public function test_seeding_again_keeps_what_an_admin_edited(): void
    {
        $product = Product::query()->where('name', 'Kaos Katun Premium Polos')->firstOrFail();
        $product->update(['price' => 99000, 'stock' => 7]);
        ProductImage::query()->where('product_id', $product->id)->delete();

        $this->seed(ProductSeeder::class);

        $product->refresh();
        $this->assertSame(99000, $product->price);
        $this->assertSame(7, $product->stock);
        $this->assertCount(0, $product->images);
    }

    public function test_image_links_follow_the_configured_app_url(): void
    {
        config(['app.url' => 'https://shop.example.test/']);
        Product::query()->delete();
        ProductImage::query()->delete();

        $this->seed(ProductSeeder::class);

        $this->assertStringStartsWith('https://shop.example.test/images/products/', (string) ProductImage::query()->value('url'));
    }
}

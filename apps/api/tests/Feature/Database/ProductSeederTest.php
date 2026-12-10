<?php

namespace Tests\Feature\Database;

use App\Models\Product;
use App\Models\ProductImage;
use Database\Seeders\CategorySeeder;
use Database\Seeders\Data\ProductDescriptions;
use Database\Seeders\ProductSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

final class ProductSeederTest extends TestCase
{
    use RefreshDatabase;

    private const SEEDED_PRODUCTS = 10;

    private const IMAGES_PER_PRODUCT = 3;

    private const DESCRIPTION_LIMIT = 5000;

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

    public function test_every_description_is_long_form_with_paragraphs_and_a_facts_block(): void
    {
        foreach (Product::query()->get() as $product) {
            $blocks = preg_split('/\n\s*\n/', $product->description);

            $this->assertGreaterThanOrEqual(3, count($blocks), $product->name);
            $this->assertLessThanOrEqual(self::DESCRIPTION_LIMIT, strlen($product->description), $product->name);
            $this->assertMatchesRegularExpression('/^[^:\n]{2,40}: .+$/m', end($blocks), $product->name);
        }
    }

    public function test_every_seeded_product_has_a_full_and_an_original_description(): void
    {
        $names = Product::query()->pluck('name')->all();

        $this->assertEqualsCanonicalizing($names, array_keys(ProductDescriptions::FULL));
        $this->assertEqualsCanonicalizing($names, array_keys(ProductDescriptions::LEGACY));
    }

    public function test_seeding_again_upgrades_a_description_that_still_has_the_original_text(): void
    {
        $name = 'Kaos Katun Premium Polos';
        Product::query()->where('name', $name)->update(['description' => ProductDescriptions::LEGACY[$name]]);

        $this->seed(ProductSeeder::class);

        $this->assertSame(ProductDescriptions::FULL[$name], Product::query()->where('name', $name)->value('description'));
    }

    public function test_seeding_again_upgrades_a_description_that_still_has_the_previous_long_text(): void
    {
        $name = 'Jaket Bomber Waterproof';
        Product::query()->where('name', $name)->update(['description' => ProductDescriptions::PREVIOUS[$name]]);

        $this->seed(ProductSeeder::class);

        $this->assertSame(ProductDescriptions::FULL[$name], Product::query()->where('name', $name)->value('description'));
    }

    public function test_every_description_has_a_summary_a_bullet_list_and_a_facts_block(): void
    {
        foreach (Product::query()->get() as $product) {
            $this->assertStringContainsString("# Ringkasan\n", $product->description, $product->name);
            $this->assertStringContainsString("# Keunggulan\n", $product->description, $product->name);
            $this->assertGreaterThanOrEqual(3, substr_count($product->description, "\n- "), $product->name);
        }
    }

    public function test_every_previous_description_is_known_for_every_seeded_product(): void
    {
        $this->assertEqualsCanonicalizing(array_keys(ProductDescriptions::FULL), array_keys(ProductDescriptions::PREVIOUS));
        $this->assertEqualsCanonicalizing(array_keys(ProductDescriptions::FULL), array_keys(ProductDescriptions::SUPERSEDED));
    }

    public function test_an_unknown_product_name_is_never_treated_as_untouched(): void
    {
        $this->assertFalse(ProductDescriptions::isUntouched('Produk tambahan admin', 'apa saja'));
    }

    public function test_seeding_again_keeps_a_description_an_admin_rewrote(): void
    {
        $name = 'Kaos Katun Premium Polos';
        Product::query()->where('name', $name)->update(['description' => 'Tulisan admin sendiri.']);

        $this->seed(ProductSeeder::class);

        $this->assertSame('Tulisan admin sendiri.', Product::query()->where('name', $name)->value('description'));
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

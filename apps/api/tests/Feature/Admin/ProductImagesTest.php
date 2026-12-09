<?php

namespace Tests\Feature\Admin;

use App\Models\AuditLog;
use App\Models\Product;
use App\Models\ProductImage;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;
use Tests\Testkit\Fixtures;

final class ProductImagesTest extends TestCase
{
    use Fixtures, RefreshDatabase;

    private function create(array $overrides, ?string $key = null): TestResponse
    {
        return $this->postJson(
            '/api/v1/admin/products',
            $this->productPayload(['stock' => 3] + $overrides),
            $this->adminHeaders() + ['Idempotency-Key' => $key ?? (string) Str::uuid()],
        );
    }

    private function update(Product $product, array $overrides): TestResponse
    {
        return $this->putJson(
            "/api/v1/admin/products/{$product->id}",
            $this->productPayload($overrides + ['version' => 1]),
            $this->adminHeaders(),
        );
    }

    public function test_a_product_is_created_with_several_images_in_the_order_given(): void
    {
        $urls = $this->imageUrls(4);

        $this->create(['imageUrls' => $urls])
            ->assertCreated()
            ->assertJsonPath('data.imageUrls', $urls);

        $this->assertSame([0, 1, 2, 3], ProductImage::query()->orderBy('position')->pluck('position')->all());
    }

    public function test_a_product_can_be_created_without_any_image(): void
    {
        $this->create(['imageUrls' => null])->assertCreated()->assertJsonPath('data.imageUrls', []);
        $this->assertSame(0, ProductImage::query()->count());
    }

    public function test_images_may_be_ordinary_links_and_not_only_webp_files(): void
    {
        $urls = ['https://cdn.example.com/a.webp', 'https://images.example.org/photo?id=7&w=640', 'http://example.net/b.jpg'];

        $this->create(['imageUrls' => $urls])->assertCreated()->assertJsonPath('data.imageUrls', $urls);
    }

    public function test_updating_replaces_the_whole_gallery_and_keeps_the_new_order(): void
    {
        $product = $this->gallery($this->product(), $this->imageUrls(3));
        $reordered = ['https://cdn.example.com/photo-3.webp', 'https://cdn.example.com/new.webp'];

        $this->update($product, ['imageUrls' => $reordered])
            ->assertOk()
            ->assertJsonPath('data.imageUrls', $reordered);

        $this->assertSame(2, ProductImage::query()->count());
    }

    public function test_updating_without_the_list_clears_the_gallery(): void
    {
        $product = $this->gallery($this->product(), $this->imageUrls(3));

        $this->update($product, ['imageUrls' => null])->assertOk()->assertJsonPath('data.imageUrls', []);
        $this->assertSame(0, ProductImage::query()->count());
    }

    public function test_a_failed_update_leaves_the_gallery_untouched(): void
    {
        $product = $this->gallery($this->product(), $this->imageUrls(3));

        $this->update($product, ['version' => 9, 'imageUrls' => ['https://cdn.example.com/other.webp']])->assertStatus(409);

        $this->assertSame($this->imageUrls(3), $product->fresh()->imageUrls());
    }

    public function test_ten_images_are_allowed_and_eleven_are_not(): void
    {
        $this->create(['imageUrls' => $this->imageUrls(10)])->assertCreated();

        $this->create(['name' => 'Produk Lain', 'imageUrls' => $this->imageUrls(11)])
            ->assertStatus(422)
            ->assertJsonFragment(['location' => 'body.imageUrls', 'code' => 'MAX']);

        $this->assertSame(1, Product::query()->count());
    }

    #[DataProvider('invalidGalleries')]
    public function test_bad_images_are_rejected_with_the_position_of_the_culprit(array $urls, string $location, string $code): void
    {
        $this->create(['imageUrls' => $urls])
            ->assertStatus(422)
            ->assertJsonFragment(['location' => $location, 'code' => $code]);

        $this->assertSame(0, Product::query()->count());
    }

    public static function invalidGalleries(): array
    {
        return [
            'second is not a url' => [['https://cdn.example.com/a.webp', 'not a url'], 'body.imageUrls.1', 'URL'],
            'script scheme' => [['javascript:alert(1)'], 'body.imageUrls.0', 'URL'],
            'file scheme' => [['file:///etc/passwd'], 'body.imageUrls.0', 'URL'],
            'empty entry' => [['https://cdn.example.com/a.webp', ''], 'body.imageUrls.1', 'REQUIRED'],
            'duplicate' => [['https://cdn.example.com/a.webp', 'https://cdn.example.com/a.webp'], 'body.imageUrls.1', 'DISTINCT'],
            'link over 2048 characters' => [['https://cdn.example.com/'.str_repeat('a', 2030).'.webp'], 'body.imageUrls.0', 'MAX'],
        ];
    }

    public function test_the_images_must_be_a_list_not_a_string(): void
    {
        $this->create(['imageUrls' => 'https://cdn.example.com/a.webp'])
            ->assertStatus(422)
            ->assertJsonFragment(['location' => 'body.imageUrls', 'code' => 'ARRAY']);
    }

    public function test_gallery_changes_are_written_to_the_audit_log(): void
    {
        $product = $this->gallery($this->product(), $this->imageUrls(2));
        $replacement = ['https://cdn.example.com/only.webp'];

        $this->update($product, ['imageUrls' => $replacement])->assertOk();

        $log = AuditLog::query()->where('action', 'updated')->sole();
        $this->assertSame($this->imageUrls(2), $log->before['imageUrls']);
        $this->assertSame($replacement, $log->after['imageUrls']);
    }

    public function test_deleting_and_restoring_a_product_keeps_its_gallery(): void
    {
        $headers = $this->adminHeaders();
        $product = $this->gallery($this->product(), $this->imageUrls(3));

        $this->deleteJson("/api/v1/admin/products/{$product->id}", [], $headers)->assertNoContent();
        $this->postJson("/api/v1/admin/products/{$product->id}/restore", [], $headers)->assertOk();

        $this->getJson("/api/v1/products/{$product->id}")->assertJsonPath('data.imageUrls', $this->imageUrls(3));
    }

    public function test_repeating_a_create_with_the_same_key_and_images_does_not_duplicate_them(): void
    {
        $payload = ['imageUrls' => $this->imageUrls(3)];

        $this->create($payload, 'gallery-key-0001')->assertCreated();
        $this->create($payload, 'gallery-key-0001')->assertCreated()->assertHeader('Idempotent-Replayed', 'true');

        $this->assertSame(1, Product::query()->count());
        $this->assertSame(3, ProductImage::query()->count());
    }

    public function test_reusing_a_key_with_different_images_is_rejected(): void
    {
        $this->create(['imageUrls' => $this->imageUrls(3)], 'gallery-key-0002')->assertCreated();

        $this->create(['imageUrls' => $this->imageUrls(2)], 'gallery-key-0002')
            ->assertStatus(422)
            ->assertJsonFragment(['code' => 'IDEMPOTENCY_KEY_REUSED']);

        $this->assertSame(3, ProductImage::query()->count());
    }
}

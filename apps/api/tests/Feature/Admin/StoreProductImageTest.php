<?php

namespace Tests\Feature\Admin;

use Illuminate\Contracts\Filesystem\Filesystem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;
use Mockery;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;
use Tests\Testkit\Fixtures;
use Tests\Testkit\ImageFiles;

final class StoreProductImageTest extends TestCase
{
    use Fixtures, ImageFiles, RefreshDatabase;

    private const MAX_BYTES = 5120 * 1024;

    protected function setUp(): void
    {
        parent::setUp();
        $root = sys_get_temp_dir().'/minishop-product-images-'.Str::random(8);
        config([
            'filesystems.disks.product-images.root' => $root,
            'filesystems.disks.product-images.url' => 'https://shop.test/images/uploads',
        ]);
        Storage::forgetDisk('product-images');
        $this->beforeApplicationDestroyed(fn () => File::deleteDirectory($root));
    }

    private function upload(mixed $file, ?array $headers = null): TestResponse
    {
        return $this->post('/api/v1/admin/product-images', ['image' => $file], $headers ?? $this->adminHeaders());
    }

    public function test_an_admin_uploads_a_webp_and_gets_a_public_url(): void
    {
        $file = $this->seededWebpUpload();
        $hash = hash_file('sha256', $file->getPathname());

        $response = $this->upload($file)->assertCreated();

        $response->assertJsonPath('data.bytes', $file->getSize())
            ->assertJsonStructure(['data' => ['url', 'width', 'height', 'bytes']]);
        $this->assertSame("https://shop.test/images/uploads/{$hash}.webp", $response->json('data.url'));
        $this->assertTrue(Storage::disk('product-images')->exists("{$hash}.webp"));
    }

    public function test_the_stored_name_comes_from_the_content_and_never_from_the_client_file_name(): void
    {
        $this->upload($this->pngUpload(name: '../../etc/passwd.php.png'))->assertCreated();

        $files = Storage::disk('product-images')->allFiles();
        $this->assertCount(1, $files);
        $this->assertMatchesRegularExpression('/^[a-f0-9]{64}\.png$/', $files[0]);
    }

    public function test_the_same_bytes_uploaded_twice_are_stored_once_with_the_same_url(): void
    {
        $first = $this->upload($this->pngUpload())->assertCreated();
        $second = $this->upload($this->pngUpload())->assertCreated();

        $this->assertSame($first->json('data.url'), $second->json('data.url'));
        $this->assertCount(1, Storage::disk('product-images')->allFiles());
    }

    public function test_an_existing_image_is_not_written_again(): void
    {
        $disk = Mockery::mock(Filesystem::class);
        $disk->shouldReceive('exists')->once()->andReturn(true);
        $disk->shouldReceive('url')->once()->andReturn('http://localhost/images/uploads/x.png');
        $disk->shouldNotReceive('put');
        Storage::shouldReceive('disk')->with('product-images')->andReturn($disk);

        $this->upload($this->pngUpload())->assertCreated();
    }

    public function test_a_visitor_without_a_token_is_rejected_and_nothing_is_stored(): void
    {
        $this->upload($this->pngUpload(), [])->assertUnauthorized()->assertJsonPath('code', 'UNAUTHORIZED');

        $this->assertSame([], Storage::disk('product-images')->allFiles());
    }

    public function test_a_missing_file_is_rejected(): void
    {
        $this->postJson('/api/v1/admin/product-images', [], $this->adminHeaders())
            ->assertStatus(422)
            ->assertJsonFragment(['location' => 'body.image', 'code' => 'REQUIRED']);
    }

    public function test_text_renamed_to_an_image_is_rejected_by_its_real_content(): void
    {
        $this->upload($this->realUpload("<?php echo 'hi';", 'evil.webp'))
            ->assertStatus(422)
            ->assertJsonFragment(['location' => 'body.image', 'code' => 'MIMETYPES']);

        $this->assertSame([], Storage::disk('product-images')->allFiles());
    }

    public function test_a_gif_is_rejected(): void
    {
        $gif = base64_decode('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7');

        $this->upload($this->realUpload($gif, 'anim.gif'))
            ->assertStatus(422)
            ->assertJsonFragment(['code' => 'MIMETYPES']);
    }

    public function test_a_truncated_image_is_rejected(): void
    {
        $this->upload($this->realUpload(substr($this->pngBytes(600, 400), 0, 20), 'broken.png'))
            ->assertStatus(422);
    }

    public function test_an_empty_file_is_rejected(): void
    {
        $this->upload($this->realUpload('', 'empty.png'))->assertStatus(422);
    }

    public static function dimensionBoundaries(): array
    {
        return [
            'exactly the minimum' => [200, 200, 201],
            'one pixel too narrow' => [199, 200, 422],
            'one pixel too short' => [200, 199, 422],
            'exactly the maximum width' => [4096, 200, 201],
            'one pixel too wide' => [4097, 200, 422],
        ];
    }

    #[DataProvider('dimensionBoundaries')]
    public function test_image_dimensions_are_enforced_at_the_boundary(int $width, int $height, int $status): void
    {
        $response = $this->upload($this->pngUpload($width, $height))->assertStatus($status);

        if ($status === 422) {
            $response->assertJsonFragment(['code' => 'DIMENSIONS']);
        }
    }

    public function test_a_file_of_exactly_the_size_limit_is_accepted_and_one_byte_more_is_rejected(): void
    {
        $this->upload($this->pngUpload(paddedToBytes: self::MAX_BYTES))->assertCreated();

        $this->upload($this->pngUpload(paddedToBytes: self::MAX_BYTES + 1))
            ->assertStatus(422)
            ->assertJsonFragment(['code' => 'MAX']);
    }

    public function test_a_failing_disk_answers_503_without_internal_detail(): void
    {
        $disk = Mockery::mock(Filesystem::class);
        $disk->shouldReceive('exists')->andReturn(false);
        $disk->shouldReceive('put')->once()->andReturn(false);
        $disk->shouldNotReceive('url');
        Storage::shouldReceive('disk')->with('product-images')->andReturn($disk);

        $response = $this->upload($this->pngUpload())
            ->assertStatus(503)
            ->assertHeader('Retry-After', '2')
            ->assertJsonPath('code', 'UNAVAILABLE');

        $this->assertSame(['status', 'title', 'code', 'requestId'], array_keys($response->json()));
    }

    public function test_the_upload_is_rate_limited_per_admin(): void
    {
        config(['minishop.uploads_per_minute' => 2]);
        $headers = $this->adminHeaders();

        $this->upload($this->pngUpload(), $headers)->assertCreated();
        $this->upload($this->pngUpload(), $headers)->assertCreated();
        $this->upload($this->pngUpload(), $headers)
            ->assertStatus(429)
            ->assertJsonPath('code', 'TOO_MANY_REQUESTS');
    }

    public function test_a_stored_url_is_accepted_as_a_product_image(): void
    {
        $url = $this->upload($this->pngUpload())->assertCreated()->json('data.url');

        $this->postJson(
            '/api/v1/admin/products',
            $this->productPayload(['stock' => 3, 'imageUrls' => [$url]]),
            $this->adminHeaders() + ['Idempotency-Key' => 'upload-then-create-1'],
        )->assertCreated()->assertJsonPath('data.imageUrls.0', $url);
    }
}

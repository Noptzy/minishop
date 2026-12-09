<?php

namespace Tests\Feature\Admin;

use App\Models\AuditLog;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Testing\TestResponse;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;
use Tests\Testkit\Fixtures;

final class CreateProductTest extends TestCase
{
    use Fixtures, RefreshDatabase;

    private function create(array $headers, array $overrides = [], string $key = 'create-key-0001'): TestResponse
    {
        return $this->postJson(
            '/api/v1/admin/products',
            $this->productPayload($overrides + ['stock' => 12]),
            $headers + ['Idempotency-Key' => $key],
        );
    }

    public function test_an_admin_creates_a_product_and_the_change_is_audited(): void
    {
        $this->create($this->adminHeaders())
            ->assertCreated()
            ->assertJsonPath('data.name', 'Meja Lipat')
            ->assertJsonPath('data.stock', 12)
            ->assertJsonPath('data.version', 1);

        $log = AuditLog::query()->sole();
        $this->assertSame('created', $log->action);
        $this->assertNull($log->before);
        $this->assertSame('Meja Lipat', $log->after['name']);
        $this->assertSame(12, $log->after['stock']);
    }

    public function test_repeating_a_create_with_the_same_key_does_not_create_twice(): void
    {
        $headers = $this->adminHeaders();

        $first = $this->create($headers, [], 'create-replay-001')->assertCreated();
        $second = $this->create($headers, [], 'create-replay-001')->assertCreated()->assertHeader('Idempotent-Replayed', 'true');

        $this->assertSame($first->json('data.id'), $second->json('data.id'));
        $this->assertSame(1, Product::query()->count());
        $this->assertSame(1, AuditLog::query()->count());
    }

    public function test_reusing_a_create_key_with_another_payload_is_rejected(): void
    {
        $headers = $this->adminHeaders();

        $this->create($headers, [], 'create-reuse-001')->assertCreated();
        $this->create($headers, ['name' => 'Kursi Lipat'], 'create-reuse-001')
            ->assertStatus(422)
            ->assertJsonFragment(['code' => 'IDEMPOTENCY_KEY_REUSED']);

        $this->assertSame(1, Product::query()->count());
    }

    public function test_creating_without_an_idempotency_key_is_rejected(): void
    {
        $this->postJson('/api/v1/admin/products', $this->productPayload(['stock' => 1]), $this->adminHeaders())
            ->assertStatus(422)
            ->assertJsonFragment(['location' => 'header.Idempotency-Key', 'code' => 'REQUIRED']);
    }

    #[DataProvider('invalidProducts')]
    public function test_it_rejects_invalid_products(array $overrides, string $location, string $code): void
    {
        $this->create($this->adminHeaders(), $overrides)
            ->assertStatus(422)
            ->assertJsonFragment(['location' => $location, 'code' => $code]);

        $this->assertSame(0, Product::query()->count());
    }

    public static function invalidProducts(): array
    {
        return [
            'name too short' => [['name' => 'A'], 'body.name', 'MIN'],
            'name too long' => [['name' => str_repeat('a', 161)], 'body.name', 'MAX'],
            'price negative' => [['price' => -1], 'body.price', 'MIN'],
            'price above the cap' => [['price' => 1000000001], 'body.price', 'MAX'],
            'price fractional' => [['price' => 10.5], 'body.price', 'INTEGER'],
            'stock negative' => [['stock' => -1], 'body.stock', 'MIN'],
            'stock above the cap' => [['stock' => 1000001], 'body.stock', 'MAX'],
            'category unknown' => [['categoryId' => '01jzzzzzzzzzzzzzzzzzzzzzzz'], 'body.categoryId', 'EXISTS'],
            'category malformed' => [['categoryId' => 'nope'], 'body.categoryId', 'ULID'],
            'image not a url' => [['imageUrls' => ['not a url']], 'body.imageUrls.0', 'URL'],
            'image with a script scheme' => [['imageUrls' => ['javascript:alert(1)']], 'body.imageUrls.0', 'URL'],
            'description missing' => [['description' => null], 'body.description', 'REQUIRED'],
        ];
    }

    public function test_product_names_are_unique_regardless_of_case(): void
    {
        $this->product(['name' => 'Meja Lipat']);

        $this->create($this->adminHeaders(), ['name' => 'meja lipat'])
            ->assertStatus(409)
            ->assertJsonPath('code', 'CONFLICT');

        $this->assertSame(1, Product::query()->count());
    }
}

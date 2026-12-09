<?php

namespace Tests\Feature\Admin;

use App\Models\AuditLog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;
use Tests\Testkit\Fixtures;

final class UpdateProductTest extends TestCase
{
    use Fixtures, RefreshDatabase;

    public function test_an_admin_updates_a_product_and_the_version_moves_forward(): void
    {
        $headers = $this->adminHeaders();
        $product = $this->product(['name' => 'Meja', 'price' => 100, 'stock' => 7]);

        $this->putJson("/api/v1/admin/products/{$product->id}", $this->productPayload(['name' => 'Meja Baru', 'price' => 200, 'version' => 1]), $headers)
            ->assertOk()
            ->assertJsonPath('data.name', 'Meja Baru')
            ->assertJsonPath('data.price', 200)
            ->assertJsonPath('data.version', 2);

        $log = AuditLog::query()->where('action', 'updated')->sole();
        $this->assertSame('Meja', $log->before['name']);
        $this->assertSame('Meja Baru', $log->after['name']);
        $this->assertSame(2, $log->after['version']);
    }

    public function test_updating_with_a_stale_version_is_a_conflict(): void
    {
        $headers = $this->adminHeaders();
        $product = $this->product(['name' => 'Meja']);

        $this->putJson("/api/v1/admin/products/{$product->id}", $this->productPayload(['name' => 'Pertama', 'version' => 1]), $headers)->assertOk();

        $this->putJson("/api/v1/admin/products/{$product->id}", $this->productPayload(['name' => 'Kedua', 'version' => 1]), $headers)
            ->assertStatus(409)
            ->assertJsonPath('code', 'CONFLICT')
            ->assertJsonFragment(['location' => 'body.version', 'code' => 'VERSION_MISMATCH']);

        $this->assertSame('Pertama', $product->fresh()->name);
    }

    public function test_the_edit_form_cannot_change_stock(): void
    {
        $product = $this->product(['stock' => 7]);

        $this->putJson(
            "/api/v1/admin/products/{$product->id}",
            $this->productPayload(['version' => 1, 'stock' => 999]),
            $this->adminHeaders(),
        )->assertOk()->assertJsonPath('data.stock', 7);
    }

    public function test_updating_a_missing_or_deleted_product_is_not_found(): void
    {
        $headers = $this->adminHeaders();
        $deleted = $this->product();
        $deleted->delete();

        $this->putJson('/api/v1/admin/products/'.Str::ulid(), $this->productPayload(['version' => 1]), $headers)->assertNotFound();
        $this->putJson("/api/v1/admin/products/{$deleted->id}", $this->productPayload(['version' => 1]), $headers)->assertNotFound();
    }

    public function test_a_version_is_required_and_must_be_positive(): void
    {
        $product = $this->product();
        $headers = $this->adminHeaders();

        $this->putJson("/api/v1/admin/products/{$product->id}", $this->productPayload(), $headers)
            ->assertStatus(422)
            ->assertJsonFragment(['location' => 'body.version', 'code' => 'REQUIRED']);

        $this->putJson("/api/v1/admin/products/{$product->id}", $this->productPayload(['version' => 0]), $headers)
            ->assertStatus(422)
            ->assertJsonFragment(['location' => 'body.version', 'code' => 'MIN']);
    }
}

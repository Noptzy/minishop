<?php

namespace Tests\Feature\Admin;

use App\Models\AuditLog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Tests\Testkit\Fixtures;

final class DeleteAndRestoreProductTest extends TestCase
{
    use Fixtures, RefreshDatabase;

    public function test_deleting_hides_the_product_but_keeps_it_for_admins(): void
    {
        $headers = $this->adminHeaders();
        $product = $this->product(['stock' => 4]);

        $this->deleteJson("/api/v1/admin/products/{$product->id}", [], $headers)->assertNoContent();

        $this->getJson("/api/v1/products/{$product->id}")->assertNotFound();
        $this->getJson("/api/v1/admin/products/{$product->id}", $headers)
            ->assertOk()
            ->assertJsonPath('data.version', 2)
            ->assertJsonPath('data.stock', 4);

        $log = AuditLog::query()->where('action', 'deleted')->sole();
        $this->assertSame(4, $log->before['stock']);
        $this->assertNull($log->after);
    }

    public function test_deleting_twice_is_not_found(): void
    {
        $headers = $this->adminHeaders();
        $product = $this->product();

        $this->deleteJson("/api/v1/admin/products/{$product->id}", [], $headers)->assertNoContent();
        $this->deleteJson("/api/v1/admin/products/{$product->id}", [], $headers)->assertNotFound();
    }

    public function test_restoring_brings_the_product_back(): void
    {
        $headers = $this->adminHeaders();
        $product = $this->product();
        $this->deleteJson("/api/v1/admin/products/{$product->id}", [], $headers)->assertNoContent();

        $this->postJson("/api/v1/admin/products/{$product->id}/restore", [], $headers)
            ->assertOk()
            ->assertJsonPath('data.deletedAt', null)
            ->assertJsonPath('data.version', 3);

        $this->getJson("/api/v1/products/{$product->id}")->assertOk();
        $this->assertSame(1, AuditLog::query()->where('action', 'restored')->count());
    }

    public function test_restoring_an_active_product_is_not_found(): void
    {
        $product = $this->product();

        $this->postJson("/api/v1/admin/products/{$product->id}/restore", [], $this->adminHeaders())->assertNotFound();
    }

    public function test_restoring_cannot_duplicate_an_active_name(): void
    {
        $headers = $this->adminHeaders();
        $old = $this->product(['name' => 'Meja Lipat']);
        $old->delete();
        $this->product(['name' => 'Meja Lipat']);

        $this->postJson("/api/v1/admin/products/{$old->id}/restore", [], $headers)
            ->assertStatus(409)
            ->assertJsonPath('code', 'CONFLICT');

        $this->assertNotNull($old->fresh()->deleted_at);
    }

    public function test_the_admin_list_can_include_or_filter_deleted_products(): void
    {
        $headers = $this->adminHeaders();
        $this->product(['name' => 'Aktif']);
        $this->product(['name' => 'Dihapus'])->delete();

        $this->getJson('/api/v1/admin/products', $headers)->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/admin/products?trashed=with', $headers)->assertJsonCount(2, 'data');
        $this->getJson('/api/v1/admin/products?trashed=only', $headers)
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Dihapus');
        $this->getJson('/api/v1/admin/products?trashed=everything', $headers)->assertStatus(422);
    }
}

<?php

namespace Tests\Feature\Admin;

use App\Models\AuditLog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;
use Tests\Testkit\Fixtures;

final class AdjustProductStockTest extends TestCase
{
    use Fixtures, RefreshDatabase;

    public function test_adjustments_add_and_remove_units_and_are_audited(): void
    {
        $headers = $this->adminHeaders();
        $product = $this->product(['stock' => 10]);

        $this->postJson("/api/v1/admin/products/{$product->id}/stock-adjustments", ['delta' => 5, 'reason' => 'restock'], $headers)
            ->assertOk()
            ->assertJsonPath('data.stock', 15);

        $this->postJson("/api/v1/admin/products/{$product->id}/stock-adjustments", ['delta' => -15], $headers)
            ->assertOk()
            ->assertJsonPath('data.stock', 0);

        $log = AuditLog::query()->where('action', 'stock_adjusted')->orderBy('created_at')->orderBy('id')->first();
        $this->assertSame(10, $log->before['stock']);
        $this->assertSame(15, $log->after['stock']);
        $this->assertSame('restock', $log->after['reason']);
    }

    public function test_stock_cannot_go_below_zero(): void
    {
        $product = $this->product(['stock' => 3]);

        $this->postJson("/api/v1/admin/products/{$product->id}/stock-adjustments", ['delta' => -4], $this->adminHeaders())
            ->assertStatus(422)
            ->assertJsonFragment(['location' => 'body.delta', 'code' => 'INSUFFICIENT_STOCK']);

        $this->assertSame(3, $product->fresh()->stock);
        $this->assertSame(0, AuditLog::query()->count());
    }

    public function test_adjustments_validate_their_input(): void
    {
        $headers = $this->adminHeaders();
        $product = $this->product();
        $url = "/api/v1/admin/products/{$product->id}/stock-adjustments";

        $this->postJson($url, ['delta' => 0], $headers)->assertStatus(422)->assertJsonFragment(['code' => 'NOT_IN']);
        $this->postJson($url, ['delta' => 100001], $headers)->assertStatus(422)->assertJsonFragment(['code' => 'MAX']);
        $this->postJson($url, ['delta' => -100001], $headers)->assertStatus(422)->assertJsonFragment(['code' => 'MIN']);
        $this->postJson($url, [], $headers)->assertStatus(422)->assertJsonFragment(['code' => 'REQUIRED']);
        $this->postJson($url, ['delta' => 1, 'reason' => str_repeat('a', 201)], $headers)->assertStatus(422)->assertJsonFragment(['code' => 'MAX']);
    }

    public function test_the_stock_ceiling_is_enforced_by_the_database(): void
    {
        $product = $this->product(['stock' => 999950000]);
        $url = "/api/v1/admin/products/{$product->id}/stock-adjustments";

        $this->postJson($url, ['delta' => 100000], $this->adminHeaders())
            ->assertStatus(409)
            ->assertJsonPath('code', 'CONFLICT');

        $this->assertSame(999950000, $product->fresh()->stock);
    }

    public function test_adjusting_a_missing_product_is_not_found(): void
    {
        $this->postJson('/api/v1/admin/products/'.Str::ulid().'/stock-adjustments', ['delta' => 1], $this->adminHeaders())
            ->assertNotFound();
    }
}

<?php

namespace Tests\Feature\Admin;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Tests\Testkit\Fixtures;

final class ShowAdminProductTest extends TestCase
{
    use Fixtures, RefreshDatabase;

    public function test_it_requires_an_admin_token(): void
    {
        $product = $this->product();

        $this->getJson("/api/v1/admin/products/{$product->id}")
            ->assertStatus(401)
            ->assertJsonPath('code', 'UNAUTHORIZED');
    }

    public function test_the_detail_carries_the_version_and_every_star_level(): void
    {
        $product = $this->product();
        $this->review($product, 5);
        $this->review($product, 4);
        $this->review($product, 4);

        $response = $this->getJson("/api/v1/admin/products/{$product->id}", $this->adminHeaders())->assertOk();

        $response->assertJsonPath('data.version', 1)
            ->assertJsonPath('data.ratingCount', 3)
            ->assertJsonPath('data.deletedAt', null);
        $this->assertSame([5, 4, 3, 2, 1], array_column($response->json('data.ratingBreakdown'), 'stars'));
        $this->assertSame([1, 2, 0, 0, 0], array_column($response->json('data.ratingBreakdown'), 'count'));
    }

    public function test_a_deleted_product_still_opens_with_its_reviews(): void
    {
        $product = $this->product();
        $this->review($product, 1);
        $product->delete();

        $response = $this->getJson("/api/v1/admin/products/{$product->id}", $this->adminHeaders())->assertOk();

        $this->assertNotNull($response->json('data.deletedAt'));
        $this->assertSame([0, 0, 0, 0, 1], array_column($response->json('data.ratingBreakdown'), 'count'));
    }

    public function test_an_unknown_product_is_not_found(): void
    {
        $this->getJson('/api/v1/admin/products/01JDZZZZZZZZZZZZZZZZZZZZZZ', $this->adminHeaders())
            ->assertStatus(404)
            ->assertJsonPath('code', 'NOT_FOUND');
    }
}

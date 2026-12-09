<?php

namespace Tests\Feature\Catalog;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;
use Tests\Testkit\Fixtures;

final class ShowProductTest extends TestCase
{
    use Fixtures, RefreshDatabase;

    public function test_it_returns_the_product_with_its_category(): void
    {
        $product = $this->product(['name' => 'Laptop', 'price' => 9000000, 'stock' => 3]);

        $this->getJson("/api/v1/products/{$product->id}")
            ->assertOk()
            ->assertJsonPath('data.id', $product->id)
            ->assertJsonPath('data.price', 9000000)
            ->assertJsonPath('data.stock', 3)
            ->assertJsonPath('data.category.name', 'Elektronik')
            ->assertJsonMissingPath('data.version')
            ->assertJsonMissingPath('data.deletedAt');
    }

    public function test_unknown_and_malformed_ids_are_not_found(): void
    {
        $this->getJson('/api/v1/products/'.Str::ulid())->assertNotFound()->assertJsonPath('code', 'NOT_FOUND');
        $this->getJson('/api/v1/products/not-an-id')->assertNotFound()->assertJsonPath('code', 'NOT_FOUND');
        $this->getJson('/api/v1/products/'.str_repeat('a', 500))->assertNotFound();
    }

    public function test_soft_deleted_products_are_not_found(): void
    {
        $product = $this->product();
        $product->delete();

        $this->getJson("/api/v1/products/{$product->id}")->assertNotFound();
    }
}

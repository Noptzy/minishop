<?php

namespace Tests\Feature\Catalog;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;
use Tests\Testkit\Fixtures;

final class ProductGalleryTest extends TestCase
{
    use Fixtures, RefreshDatabase;

    private function queriesForList(): int
    {
        DB::flushQueryLog();
        DB::enableQueryLog();

        $this->getJson('/api/v1/products?pageSize=100')->assertOk();

        return count(DB::getQueryLog());
    }

    public function test_the_detail_lists_every_image_in_order(): void
    {
        $product = $this->gallery($this->product(), $this->imageUrls(5));

        $this->getJson("/api/v1/products/{$product->id}")
            ->assertOk()
            ->assertJsonPath('data.imageUrls', $this->imageUrls(5));
    }

    public function test_the_list_shows_the_gallery_of_every_product(): void
    {
        $first = $this->gallery($this->product(['name' => 'Aaa']), $this->imageUrls(3, 'https://cdn.example.com/aaa'));
        $this->product(['name' => 'Bbb']);

        $response = $this->getJson('/api/v1/products?sort=name&order=asc')->assertOk();

        $response->assertJsonPath('data.0.id', $first->id)
            ->assertJsonPath('data.0.imageUrls', $this->imageUrls(3, 'https://cdn.example.com/aaa'))
            ->assertJsonPath('data.1.imageUrls', []);
    }

    public function test_a_product_without_images_has_an_empty_list_not_null(): void
    {
        $product = $this->product();

        $this->getJson("/api/v1/products/{$product->id}")->assertJsonPath('data.imageUrls', []);
    }

    public function test_listing_does_not_query_per_product(): void
    {
        $this->gallery($this->product(), $this->imageUrls(3));
        $withOne = $this->queriesForList();

        for ($index = 0; $index < 11; $index++) {
            $this->gallery($this->product(), $this->imageUrls(3, "https://cdn.example.com/p{$index}"));
        }

        $this->assertSame($withOne, $this->queriesForList());
    }

    public function test_the_gallery_is_visible_to_admins_too(): void
    {
        $product = $this->gallery($this->product(), $this->imageUrls(2));

        $this->getJson("/api/v1/admin/products/{$product->id}", $this->adminHeaders())
            ->assertOk()
            ->assertJsonPath('data.imageUrls', $this->imageUrls(2));
    }
}

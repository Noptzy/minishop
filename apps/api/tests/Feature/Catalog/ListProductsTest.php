<?php

namespace Tests\Feature\Catalog;

use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;
use Tests\Testkit\Fixtures;

final class ListProductsTest extends TestCase
{
    use Fixtures, RefreshDatabase;

    public function test_it_lists_products_with_page_metadata(): void
    {
        $this->product(['name' => 'Alpha']);
        $this->product(['name' => 'Beta']);

        $this->getJson('/api/v1/products')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('meta', ['page' => 1, 'pageSize' => 10, 'totalPages' => 1, 'isTotalExact' => true, 'hasNext' => false])
            ->assertJsonPath('data.0.category.slug', 'elektronik');
    }

    public function test_it_paginates_and_reports_whether_a_next_page_exists(): void
    {
        for ($number = 1; $number <= 12; $number++) {
            $this->product(['name' => "Produk {$number}"]);
        }

        $this->getJson('/api/v1/products?pageSize=10')
            ->assertJsonCount(10, 'data')
            ->assertJsonPath('meta.hasNext', true)
            ->assertJsonPath('meta.totalPages', 2);

        $this->getJson('/api/v1/products?pageSize=10&page=2')
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('meta.hasNext', false);
    }

    public function test_it_searches_names_case_insensitively(): void
    {
        $this->product(['name' => 'Kaos Merah']);
        $this->product(['name' => 'Celana Biru']);

        $this->getJson('/api/v1/products?q=KAOS')
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Kaos Merah');
    }

    public function test_search_treats_like_wildcards_as_plain_text(): void
    {
        $this->product(['name' => 'Kaos 100% Katun']);
        $this->product(['name' => 'Kaos 1000 Katun']);

        $this->getJson('/api/v1/products?q='.urlencode('100%'))
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Kaos 100% Katun');
    }

    public function test_it_filters_by_category_slug(): void
    {
        $this->product(['name' => 'Laptop']);
        $this->product(['name' => 'Kemeja', 'category_id' => $this->category('fashion')->id]);

        $this->getJson('/api/v1/products?category=fashion')
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Kemeja');
    }

    public function test_it_sorts_by_price_in_both_directions(): void
    {
        $this->product(['name' => 'Mahal', 'price' => 300]);
        $this->product(['name' => 'Murah', 'price' => 100]);
        $this->product(['name' => 'Sedang', 'price' => 200]);

        $this->getJson('/api/v1/products?sort=price&order=asc')
            ->assertJsonPath('data.*.name', ['Murah', 'Sedang', 'Mahal']);

        $this->getJson('/api/v1/products?sort=price&order=desc')
            ->assertJsonPath('data.*.name', ['Mahal', 'Sedang', 'Murah']);
    }

    public function test_it_hides_soft_deleted_products(): void
    {
        $this->product(['name' => 'Aktif']);
        $this->product(['name' => 'Dihapus'])->delete();

        $this->getJson('/api/v1/products')
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Aktif');
    }

    #[DataProvider('invalidQueries')]
    public function test_it_rejects_invalid_query_values(string $query, string $location, string $code): void
    {
        $this->getJson("/api/v1/products?{$query}")
            ->assertStatus(422)
            ->assertJsonPath('code', 'VALIDATION_FAILED')
            ->assertJsonFragment(['location' => $location, 'code' => $code]);
    }

    public static function invalidQueries(): array
    {
        return [
            'search too short' => ['q=a', 'query.q', 'MIN'],
            'search too long' => ['q='.str_repeat('a', 101), 'query.q', 'MAX'],
            'unknown sort' => ['sort=password', 'query.sort', 'IN'],
            'unknown order' => ['order=sideways', 'query.order', 'IN'],
            'page size outside the allowlist' => ['pageSize=11', 'query.pageSize', 'IN'],
            'page size above the cap' => ['pageSize=1000', 'query.pageSize', 'IN'],
            'page zero' => ['page=0', 'query.page', 'MIN'],
            'page not a number' => ['page=abc', 'query.page', 'INTEGER'],
            'unknown category' => ['category=tidak-ada', 'query.category', 'EXISTS'],
            'offset beyond the cap' => ['page=1002&pageSize=10', 'query.page', 'OFFSET_TOO_LARGE'],
        ];
    }

    public function test_it_allows_the_last_page_that_is_still_within_the_offset_cap(): void
    {
        $this->getJson('/api/v1/products?page=1001&pageSize=10')->assertOk()->assertJsonCount(0, 'data');
    }

    public function test_it_supports_conditional_requests(): void
    {
        $this->product(['name' => 'Alpha']);

        $etag = $this->getJson('/api/v1/products')->assertOk()->headers->get('ETag');

        $this->assertNotEmpty($etag);
        $this->getJson('/api/v1/products', ['If-None-Match' => $etag])->assertStatus(304);
    }
}

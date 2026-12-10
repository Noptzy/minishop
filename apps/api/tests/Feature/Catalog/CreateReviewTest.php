<?php

namespace Tests\Feature\Catalog;

use App\Models\ProductReview;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;
use Tests\Testkit\Fixtures;

final class CreateReviewTest extends TestCase
{
    use Fixtures, RefreshDatabase;

    public function test_anyone_can_leave_a_review_and_the_product_totals_follow(): void
    {
        $product = $this->product();

        $this->postReview($product, ['authorName' => 'Siti Rahmawati', 'rating' => 4, 'comment' => 'Mantap'])
            ->assertCreated()
            ->assertJsonPath('data.authorName', 'Siti Rahmawati')
            ->assertJsonPath('data.rating', 4)
            ->assertJsonPath('data.productName', $product->name);

        $fresh = $product->fresh();
        $this->assertSame(1, $fresh->rating_count);
        $this->assertSame(4, $fresh->rating_sum);
        $this->assertSame(4.0, $fresh->ratingAverage());
    }

    public function test_the_average_accumulates_across_reviews(): void
    {
        $product = $this->product();

        foreach ([5, 4, 3] as $rating) {
            $this->postReview($product, ['rating' => $rating])->assertCreated();
        }

        $detail = $this->getJson("/api/v1/products/{$product->id}");

        $this->assertEquals(4, $detail->json('data.ratingAverage'));
        $detail->assertJsonPath('data.ratingCount', 3);
    }

    public function test_the_comment_is_optional_and_whitespace_only_becomes_empty(): void
    {
        $product = $this->product();

        $this->postReview($product, ['comment' => null])->assertCreated()->assertJsonPath('data.comment', null);
        $this->postReview($product, ['comment' => "   \n  "])->assertCreated()->assertJsonPath('data.comment', null);
    }

    public function test_the_name_is_trimmed_and_unicode_is_kept(): void
    {
        $product = $this->product();

        $this->postReview($product, ['authorName' => '  Ünal 🙂  ', 'comment' => 'Terima kasih 🙏'])
            ->assertCreated()
            ->assertJsonPath('data.authorName', 'Ünal 🙂')
            ->assertJsonPath('data.comment', 'Terima kasih 🙏');
    }

    public function test_html_in_the_text_is_stored_as_plain_text_and_never_executed_by_the_api(): void
    {
        $product = $this->product();

        $this->postReview($product, ['comment' => '<script>alert(1)</script>'])
            ->assertCreated()
            ->assertJsonPath('data.comment', '<script>alert(1)</script>');
    }

    public function test_a_retry_with_the_same_key_returns_the_same_review_and_counts_once(): void
    {
        $product = $this->product();
        $first = $this->postReview($product, ['rating' => 5], 'review-key-0001')->assertCreated();

        $this->postReview($product, ['rating' => 5], 'review-key-0001')
            ->assertCreated()
            ->assertHeader('Idempotent-Replayed', 'true')
            ->assertJsonPath('data.id', $first->json('data.id'));

        $this->assertSame(1, ProductReview::query()->count());
        $this->assertSame(1, $product->fresh()->rating_count);
    }

    public function test_reusing_a_key_for_a_different_review_is_refused(): void
    {
        $product = $this->product();
        $this->postReview($product, ['rating' => 5], 'review-key-0002')->assertCreated();

        $this->postReview($product, ['rating' => 1], 'review-key-0002')
            ->assertStatus(422)
            ->assertJsonFragment(['location' => 'header.Idempotency-Key', 'code' => 'IDEMPOTENCY_KEY_REUSED']);

        $this->assertSame(1, $product->fresh()->rating_count);
    }

    public function test_the_idempotency_key_is_mandatory_and_must_look_valid(): void
    {
        $product = $this->product();

        $this->postJson("/api/v1/products/{$product->id}/reviews", ['authorName' => 'Budi', 'rating' => 5])
            ->assertStatus(422)
            ->assertJsonFragment(['location' => 'header.Idempotency-Key', 'code' => 'REQUIRED']);

        $this->postJson("/api/v1/products/{$product->id}/reviews", ['authorName' => 'Budi', 'rating' => 5], ['Idempotency-Key' => 'x'])
            ->assertStatus(422)
            ->assertJsonFragment(['location' => 'header.Idempotency-Key', 'code' => 'INVALID']);
    }

    public function test_an_unknown_or_deleted_product_cannot_be_reviewed_and_nothing_is_stored(): void
    {
        $gone = $this->product();
        $gone->delete();

        $this->postReview((string) Str::ulid())->assertNotFound();
        $this->postReview($gone)->assertNotFound();

        $this->assertSame(0, ProductReview::query()->count());
    }

    #[DataProvider('invalidPayloads')]
    public function test_it_rejects_invalid_payloads_without_touching_the_totals(array $payload, string $location): void
    {
        $product = $this->product();

        $this->postReview($product, $payload)
            ->assertStatus(422)
            ->assertJsonPath('code', 'VALIDATION_FAILED')
            ->assertJsonFragment(['location' => $location]);

        $this->assertSame(0, $product->fresh()->rating_count);
        $this->assertSame(0, ProductReview::query()->count());
    }

    public static function invalidPayloads(): array
    {
        return [
            'rating zero' => [['rating' => 0], 'body.rating'],
            'rating six' => [['rating' => 6], 'body.rating'],
            'rating negative' => [['rating' => -1], 'body.rating'],
            'rating decimal' => [['rating' => 4.5], 'body.rating'],
            'rating text' => [['rating' => 'bintang lima'], 'body.rating'],
            'rating missing' => [['rating' => null], 'body.rating'],
            'name empty' => [['authorName' => ''], 'body.authorName'],
            'name only spaces' => [['authorName' => '     '], 'body.authorName'],
            'name one character' => [['authorName' => 'A'], 'body.authorName'],
            'name too long' => [['authorName' => str_repeat('a', 81)], 'body.authorName'],
            'name not text' => [['authorName' => ['x']], 'body.authorName'],
            'comment too long' => [['comment' => str_repeat('a', 1001)], 'body.comment'],
            'comment not text' => [['comment' => ['x']], 'body.comment'],
        ];
    }

    public function test_the_limit_values_are_accepted(): void
    {
        $product = $this->product();

        $this->postReview($product, ['authorName' => 'AB', 'rating' => 1, 'comment' => str_repeat('a', 1000)])->assertCreated();
        $this->postReview($product, ['authorName' => str_repeat('a', 80), 'rating' => 5])->assertCreated();
    }

    public function test_posting_reviews_is_rate_limited_per_client(): void
    {
        $product = $this->product();
        $limit = (int) config('minishop.reviews_per_minute');

        foreach (range(1, $limit) as $ignored) {
            $this->postReview($product)->assertCreated();
        }

        $this->postReview($product)->assertStatus(429);
    }
}

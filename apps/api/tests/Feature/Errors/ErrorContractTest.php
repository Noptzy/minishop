<?php

namespace Tests\Feature\Errors;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use RuntimeException;
use Tests\TestCase;
use Tests\Testkit\Fixtures;

final class ErrorContractTest extends TestCase
{
    use Fixtures, RefreshDatabase;

    public function test_unknown_routes_answer_with_problem_details(): void
    {
        $response = $this->getJson('/api/v1/does-not-exist')->assertNotFound();

        $this->assertStringStartsWith('application/problem+json', $response->headers->get('Content-Type'));
        $response->assertJsonPath('status', 404)
            ->assertJsonPath('code', 'NOT_FOUND')
            ->assertJsonPath('title', 'Not Found')
            ->assertJsonStructure(['status', 'title', 'code', 'requestId'])
            ->assertJsonMissingPath('message');
    }

    public function test_a_valid_request_id_is_echoed_back(): void
    {
        $this->getJson('/api/v1/does-not-exist', ['X-Request-Id' => 'client-request-1234'])
            ->assertHeader('X-Request-Id', 'client-request-1234')
            ->assertJsonPath('requestId', 'client-request-1234');
    }

    public function test_an_unsafe_request_id_is_replaced(): void
    {
        $response = $this->getJson('/api/v1/does-not-exist', ['X-Request-Id' => "bad id\nwith newline"]);

        $this->assertSame(26, strlen($response->headers->get('X-Request-Id')));
    }

    public function test_internal_failures_never_expose_their_cause(): void
    {
        config(['app.debug' => true]);
        Route::get('/api/v1/boom', fn () => throw new RuntimeException('secret-sql-detail select * from users'));

        $response = $this->getJson('/api/v1/boom')->assertStatus(500);

        $response->assertJsonPath('code', 'INTERNAL_ERROR');
        $this->assertSame(['status', 'title', 'code', 'requestId'], array_keys($response->json()));
        $this->assertStringNotContainsString('secret-sql-detail', $response->getContent());
        $this->assertStringNotContainsString('RuntimeException', $response->getContent());
    }

    public function test_a_method_that_is_not_allowed_is_a_bad_request(): void
    {
        $this->deleteJson('/api/v1/products')->assertStatus(400)->assertJsonPath('code', 'BAD_REQUEST');
    }

    public function test_bodies_over_the_limit_are_rejected(): void
    {
        $this->postJson('/api/v1/orders', ['customerName' => str_repeat('a', 1_100_000)], ['Idempotency-Key' => 'oversized-0001'])
            ->assertStatus(400)
            ->assertJsonPath('code', 'BAD_REQUEST');
    }

    public function test_malformed_json_never_causes_a_server_error(): void
    {
        $response = $this->call(
            'POST',
            '/api/v1/orders',
            [],
            [],
            [],
            ['CONTENT_TYPE' => 'application/json', 'HTTP_ACCEPT' => 'application/json', 'HTTP_IDEMPOTENCY_KEY' => 'malformed-0001'],
            '{"customerName": ',
        );

        $this->assertContains($response->getStatusCode(), [400, 422]);
        $this->assertStringStartsWith('application/problem+json', $response->headers->get('Content-Type'));
    }

    public function test_database_uniqueness_violations_become_conflicts(): void
    {
        $category = $this->category();
        $this->product(['name' => 'Meja Lipat', 'category_id' => $category->id]);

        $this->postJson('/api/v1/admin/products', [
            'name' => 'meja lipat',
            'description' => 'Duplikat',
            'price' => 1000,
            'stock' => 1,
            'categoryId' => $category->id,
        ], $this->adminHeaders() + ['Idempotency-Key' => 'duplicate-0001'])
            ->assertStatus(409)
            ->assertJsonPath('code', 'CONFLICT')
            ->assertJsonFragment(['code' => 'ALREADY_EXISTS']);
    }

    public function test_the_health_endpoint_is_up(): void
    {
        $this->get('/up')->assertOk();
    }
}

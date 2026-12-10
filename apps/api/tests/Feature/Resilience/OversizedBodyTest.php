<?php

namespace Tests\Feature\Resilience;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Tests\Testkit\Fixtures;

final class OversizedBodyTest extends TestCase
{
    use Fixtures, RefreshDatabase;

    private const ONE_MEBIBYTE = 1048576;

    private const UPLOAD_LIMIT = 6291456;

    public function test_a_json_request_over_the_default_limit_is_rejected(): void
    {
        $this->postJson(
            '/api/v1/orders',
            [],
            ['Content-Length' => (string) (self::ONE_MEBIBYTE + 1), 'Idempotency-Key' => 'oversized-body-0001'],
        )->assertStatus(400)->assertJsonPath('code', 'BAD_REQUEST');
    }

    public function test_the_upload_route_accepts_what_the_default_limit_would_reject(): void
    {
        $this->post(
            '/api/v1/admin/product-images',
            [],
            $this->adminHeaders() + ['Content-Length' => (string) (self::ONE_MEBIBYTE * 3)],
        )->assertStatus(422)->assertJsonFragment(['code' => 'REQUIRED']);
    }

    public function test_the_upload_route_still_rejects_a_body_over_its_own_limit(): void
    {
        $this->post(
            '/api/v1/admin/product-images',
            [],
            $this->adminHeaders() + ['Content-Length' => (string) (self::UPLOAD_LIMIT + 1)],
        )->assertStatus(400)->assertJsonPath('code', 'BAD_REQUEST');
    }
}

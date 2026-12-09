<?php

namespace Tests\Feature\Resilience;

use Illuminate\Support\Str;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;
use Tests\Testkit\Fixtures;
use Tests\Testkit\SimulatesDatabaseOutage;

final class DatabaseOutageTest extends TestCase
{
    use Fixtures, SimulatesDatabaseOutage;

    private const BLACKHOLE_ADDRESS = '192.0.2.1';

    private const CONNECT_BUDGET_SECONDS = 6.0;

    private function assertUnavailable(TestResponse $response): void
    {
        $response->assertStatus(503)
            ->assertHeader('Retry-After', '1')
            ->assertJsonPath('code', 'UNAVAILABLE');

        $this->assertStringStartsWith('application/problem+json', $response->headers->get('Content-Type'));
        $this->assertSame(['status', 'title', 'code', 'requestId'], array_keys($response->json()));
        $this->assertNotEmpty($response->json('requestId'));

        foreach (['SQLSTATE', '127.0.0.1', 'pgsql', 'connection'] as $internal) {
            $this->assertStringNotContainsStringIgnoringCase($internal, $response->getContent());
        }
    }

    public function test_readiness_reports_unavailable_when_the_database_cannot_be_reached(): void
    {
        $this->loseTheDatabase();

        $this->assertUnavailable($this->getJson('/ready'));
    }

    public function test_liveness_stays_up_while_the_database_is_down(): void
    {
        $this->loseTheDatabase();

        $this->get('/up')->assertOk();
    }

    public function test_catalog_reads_are_unavailable_not_internal_errors(): void
    {
        $this->loseTheDatabase();

        $this->assertUnavailable($this->getJson('/api/v1/products'));
    }

    public function test_checkout_is_unavailable_and_tells_the_client_to_retry(): void
    {
        $this->loseTheDatabase();

        $this->assertUnavailable($this->checkout([['productId' => (string) Str::ulid(), 'quantity' => 1]]));
    }

    public function test_admin_requests_are_unavailable_not_unauthorized_during_an_outage(): void
    {
        $headers = $this->adminHeaders();
        $this->loseTheDatabase();

        $this->assertUnavailable($this->getJson('/api/v1/admin/products', $headers));
    }

    public function test_admin_login_is_unavailable_during_an_outage(): void
    {
        $this->loseTheDatabase();

        $this->assertUnavailable($this->postJson('/api/v1/admin/login', [
            'email' => 'nobody@example.test',
            'password' => 'not-a-real-password-1',
        ]));
    }

    public function test_an_unroutable_database_host_fails_within_the_connect_budget(): void
    {
        $this->loseTheDatabase(self::BLACKHOLE_ADDRESS, 5432);
        $startedAt = microtime(true);

        $response = $this->getJson('/ready');

        $this->assertLessThan(self::CONNECT_BUDGET_SECONDS, microtime(true) - $startedAt);
        $response->assertStatus(503)->assertJsonPath('code', 'UNAVAILABLE');
    }
}

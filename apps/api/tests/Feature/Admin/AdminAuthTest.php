<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Arr;
use Tests\TestCase;
use Tests\Testkit\Fixtures;

final class AdminAuthTest extends TestCase
{
    use Fixtures, RefreshDatabase;

    private const PASSWORD = 'minishop-test-password';

    private const EMAIL = 'admin@minishop.test';

    protected function setUp(): void
    {
        parent::setUp();

        User::factory()->create(['email' => self::EMAIL]);
    }

    private function login(string $email = self::EMAIL, string $password = self::PASSWORD)
    {
        return $this->postJson('/api/v1/admin/login', ['email' => $email, 'password' => $password]);
    }

    private function bearer(string $token): array
    {
        return ['Authorization' => "Bearer {$token}"];
    }

    public function test_valid_credentials_return_a_token_that_works(): void
    {
        $response = $this->login('ADMIN@minishop.test')
            ->assertOk()
            ->assertJsonStructure(['data' => ['token', 'expiresAt']]);

        $this->assertStringContainsString('no-store', $response->headers->get('Cache-Control'));

        $this->getJson('/api/v1/admin/me', $this->bearer($response->json('data.token')))
            ->assertOk()
            ->assertJsonPath('data.email', self::EMAIL)
            ->assertJsonMissingPath('data.password');
    }

    public function test_unknown_email_and_wrong_password_look_identical(): void
    {
        $unknown = $this->login('nobody@minishop.test')->assertUnauthorized();
        $wrong = $this->login(self::EMAIL, 'a-wrong-password')->assertUnauthorized();

        $this->assertSame('UNAUTHORIZED', $wrong->json('code'));
        $this->assertSame(Arr::except($unknown->json(), 'requestId'), Arr::except($wrong->json(), 'requestId'));
    }

    public function test_missing_and_malformed_credentials_are_validation_errors(): void
    {
        $this->postJson('/api/v1/admin/login', [])
            ->assertStatus(422)
            ->assertJsonFragment(['location' => 'body.email', 'code' => 'REQUIRED'])
            ->assertJsonFragment(['location' => 'body.password', 'code' => 'REQUIRED']);

        $this->login('not-an-email')->assertStatus(422)->assertJsonFragment(['code' => 'EMAIL']);
        $this->login(self::EMAIL, str_repeat('a', 129))->assertStatus(422)->assertJsonFragment(['code' => 'MAX']);
    }

    public function test_repeated_attempts_are_throttled(): void
    {
        for ($attempt = 1; $attempt <= 5; $attempt++) {
            $this->login(self::EMAIL, 'a-wrong-password')->assertUnauthorized();
        }

        $this->login()
            ->assertStatus(429)
            ->assertJsonPath('code', 'TOO_MANY_REQUESTS')
            ->assertHeader('Retry-After');
    }

    public function test_logout_revokes_the_token(): void
    {
        $token = $this->login()->json('data.token');

        $this->postJson('/api/v1/admin/logout', [], $this->bearer($token))->assertNoContent();

        $this->app['auth']->forgetGuards();
        $this->getJson('/api/v1/admin/me', $this->bearer($token))
            ->assertUnauthorized()
            ->assertJsonPath('code', 'UNAUTHORIZED');
    }

    public function test_tokens_expire(): void
    {
        $token = $this->login()->json('data.token');

        $this->travel(481)->minutes();

        $this->app['auth']->forgetGuards();
        $this->getJson('/api/v1/admin/me', $this->bearer($token))->assertUnauthorized();
    }

    public function test_a_new_login_revokes_the_previous_token(): void
    {
        $first = $this->login()->json('data.token');
        $second = $this->login()->json('data.token');

        $this->app['auth']->forgetGuards();
        $this->getJson('/api/v1/admin/me', $this->bearer($first))->assertUnauthorized();

        $this->app['auth']->forgetGuards();
        $this->getJson('/api/v1/admin/me', $this->bearer($second))->assertOk();
    }

    public function test_garbage_tokens_are_unauthorized(): void
    {
        $this->getJson('/api/v1/admin/me', $this->bearer('garbage'))->assertUnauthorized();
        $this->getJson('/api/v1/admin/me', $this->bearer('01jzzzzzzzzzzzzzzzzzzzzzzz|garbage'))->assertUnauthorized();
        $this->getJson('/api/v1/admin/me')->assertUnauthorized();
    }
}

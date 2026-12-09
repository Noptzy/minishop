<?php

namespace Tests\Feature\Admin;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Routing\Route as RouteDefinition;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

final class AuthorizationMatrixTest extends TestCase
{
    use RefreshDatabase;

    private const SAMPLE_ID = '01jzzzzzzzzzzzzzzzzzzzzzzz';

    public function test_every_admin_route_rejects_anonymous_requests(): void
    {
        $adminRoutes = collect(Route::getRoutes()->getRoutes())
            ->filter(fn (RouteDefinition $route): bool => str_starts_with($route->uri(), 'api/v1/admin/'))
            ->reject(fn (RouteDefinition $route): bool => $route->uri() === 'api/v1/admin/login');

        $this->assertGreaterThanOrEqual(12, $adminRoutes->count());

        foreach ($adminRoutes as $route) {
            $uri = '/'.preg_replace('/\{[^}]+\}/', self::SAMPLE_ID, $route->uri());

            foreach (array_diff($route->methods(), ['HEAD']) as $method) {
                $this->json($method, $uri)
                    ->assertStatus(401)
                    ->assertJsonPath('code', 'UNAUTHORIZED');
            }
        }
    }

    public function test_clients_that_send_no_accept_header_still_get_a_401(): void
    {
        $response = $this->call('GET', '/api/v1/admin/products')->assertStatus(401);

        $response->assertJsonPath('code', 'UNAUTHORIZED');
        $this->assertStringStartsWith('application/problem+json', $response->headers->get('Content-Type'));

        $this->call('GET', '/api/v1/admin/me', [], [], [], ['HTTP_AUTHORIZATION' => 'Bearer garbage'])
            ->assertStatus(401);
    }

    public function test_only_the_login_route_is_open_under_the_admin_prefix(): void
    {
        $open = collect(Route::getRoutes()->getRoutes())
            ->filter(fn (RouteDefinition $route): bool => str_starts_with($route->uri(), 'api/v1/admin/'))
            ->filter(fn (RouteDefinition $route): bool => ! in_array('auth:sanctum', $route->gatherMiddleware(), true))
            ->map(fn (RouteDefinition $route): string => $route->uri())
            ->values()
            ->all();

        $this->assertSame(['api/v1/admin/login'], $open);
    }
}

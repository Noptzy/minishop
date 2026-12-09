<?php

namespace Tests\Feature\Documentation;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

final class OpenApiDocumentTest extends TestCase
{
    use RefreshDatabase;

    private function generated(): array
    {
        $path = tempnam(sys_get_temp_dir(), 'openapi');

        Artisan::call('scramble:export', ['--path' => $path]);

        $document = json_decode((string) file_get_contents($path), true, flags: JSON_THROW_ON_ERROR);
        unlink($path);

        return $document;
    }

    public function test_every_operation_has_a_unique_id_equal_to_its_route_name(): void
    {
        $operationIds = [];

        foreach ($this->generated()['paths'] as $operations) {
            foreach ($operations as $operation) {
                $operationIds[] = $operation['operationId'];
            }
        }

        $routeNames = collect(Route::getRoutes()->getRoutes())
            ->filter(fn ($route): bool => str_starts_with($route->uri(), 'api/v1/'))
            ->map(fn ($route): string => $route->getName())
            ->sort()
            ->values()
            ->all();

        sort($operationIds);

        $this->assertSame($routeNames, $operationIds);
        $this->assertSame(count($operationIds), count(array_unique($operationIds)));
    }

    public function test_every_error_response_is_documented_as_problem_details(): void
    {
        $document = $this->generated();
        $problem = ['$ref' => '#/components/schemas/Problem'];
        $checked = 0;

        foreach ($document['paths'] as $operations) {
            foreach ($operations as $operation) {
                foreach ($operation['responses'] as $status => $response) {
                    if ((int) $status < 400) {
                        continue;
                    }

                    $response = isset($response['$ref'])
                        ? $document['components']['responses'][basename($response['$ref'])]
                        : $response;

                    $this->assertSame(['application/problem+json'], array_keys($response['content']));
                    $this->assertSame($problem, $response['content']['application/problem+json']['schema']);
                    $checked++;
                }
            }
        }

        $this->assertGreaterThan(40, $checked);
        $this->assertContains('VALIDATION_FAILED', $document['components']['schemas']['Problem']['properties']['code']['enum']);
    }

    public function test_every_authenticated_operation_documents_the_bearer_scheme_and_public_ones_opt_out(): void
    {
        $document = $this->generated();

        $this->assertArrayHasKey('http', $document['components']['securitySchemes']);
        $this->assertSame('bearer', $document['components']['securitySchemes']['http']['scheme']);
        $this->assertSame([], $document['paths']['/v1/products']['get']['security']);
        $this->assertSame([], $document['paths']['/v1/admin/login']['post']['security']);
        $this->assertArrayNotHasKey('security', $document['paths']['/v1/admin/products']['get']);
    }
}

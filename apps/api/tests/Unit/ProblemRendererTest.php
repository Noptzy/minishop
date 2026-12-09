<?php

namespace Tests\Unit;

use App\Http\Errors\ProblemRenderer;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use PDOException;
use PHPUnit\Framework\Attributes\DataProvider;
use RuntimeException;
use Tests\TestCase;
use Throwable;

final class ProblemRendererTest extends TestCase
{
    private const SECRET = 'secret-driver-detail';

    public static function transientStates(): array
    {
        return [
            'serialization failure' => ['40001'],
            'deadlock detected' => ['40P01'],
            'lock not available' => ['55P03'],
            'statement timeout' => ['57014'],
            'administrator shutdown' => ['57P01'],
            'crash shutdown' => ['57P02'],
            'cannot connect now' => ['57P03'],
            'too many connections' => ['53300'],
            'connection failure' => ['08006'],
            'connection could not be established' => ['08001'],
            'connection does not exist' => ['08003'],
        ];
    }

    public static function permanentStates(): array
    {
        return [
            'undefined table' => ['42P01'],
            'undefined column' => ['42703'],
            'invalid text representation' => ['22P02'],
            'internal error' => ['XX000'],
        ];
    }

    private function render(Throwable $exception): JsonResponse
    {
        $request = Request::create('/api/v1/products');
        $request->attributes->set('requestId', 'request-id-for-test');

        return app(ProblemRenderer::class)->render($exception, $request);
    }

    private function queryException(?string $state): QueryException
    {
        $driver = new PDOException(self::SECRET);
        $driver->errorInfo = $state === null ? null : [$state, 7, self::SECRET];

        return new QueryException('pgsql', 'select '.self::SECRET, [], $driver);
    }

    private function assertProblem(JsonResponse $response, int $status, string $code): void
    {
        $body = $response->getData(true);

        $this->assertSame($status, $response->getStatusCode());
        $this->assertSame($code, $body['code']);
        $this->assertSame(['status', 'title', 'code', 'requestId'], array_values(array_diff(array_keys($body), ['errors'])));
        $this->assertStringNotContainsString(self::SECRET, (string) $response->getContent());
        $this->assertStringStartsWith('application/problem+json', $response->headers->get('Content-Type'));
    }

    #[DataProvider('transientStates')]
    public function test_transient_database_states_are_unavailable_and_retryable(string $state): void
    {
        $response = $this->render($this->queryException($state));

        $this->assertProblem($response, 503, 'UNAVAILABLE');
        $this->assertSame('1', $response->headers->get('Retry-After'));
    }

    #[DataProvider('permanentStates')]
    public function test_other_database_states_are_internal_errors_without_a_retry_hint(string $state): void
    {
        $response = $this->render($this->queryException($state));

        $this->assertProblem($response, 500, 'INTERNAL_ERROR');
        $this->assertNull($response->headers->get('Retry-After'));
    }

    public function test_a_connection_that_was_never_established_is_unavailable(): void
    {
        $response = $this->render($this->queryException(null));

        $this->assertProblem($response, 503, 'UNAVAILABLE');
        $this->assertSame('1', $response->headers->get('Retry-After'));
    }

    public function test_a_driver_failure_outside_a_statement_is_unavailable(): void
    {
        $response = $this->render(new PDOException(self::SECRET));

        $this->assertProblem($response, 503, 'UNAVAILABLE');
        $this->assertSame('1', $response->headers->get('Retry-After'));
    }

    public function test_a_query_failure_without_a_driver_cause_is_an_internal_error(): void
    {
        $exception = new QueryException('pgsql', 'select '.self::SECRET, [], new RuntimeException(self::SECRET));

        $this->assertProblem($this->render($exception), 500, 'INTERNAL_ERROR');
    }

    public function test_unique_violations_are_conflicts(): void
    {
        $response = $this->render($this->queryException('23505'));

        $this->assertProblem($response, 409, 'CONFLICT');
    }

    public function test_check_and_foreign_key_violations_are_conflicts(): void
    {
        foreach (['23514', '23503'] as $state) {
            $this->assertProblem($this->render($this->queryException($state)), 409, 'CONFLICT');
        }
    }
}

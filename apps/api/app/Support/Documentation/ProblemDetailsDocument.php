<?php

namespace App\Support\Documentation;

use App\Enums\ErrorCode;
use Dedoc\Scramble\Support\Generator\OpenApi;
use Dedoc\Scramble\Support\Generator\Reference;
use Dedoc\Scramble\Support\Generator\Response;
use Dedoc\Scramble\Support\Generator\Schema;
use Dedoc\Scramble\Support\Generator\Types\ArrayType;
use Dedoc\Scramble\Support\Generator\Types\IntegerType;
use Dedoc\Scramble\Support\Generator\Types\ObjectType;
use Dedoc\Scramble\Support\Generator\Types\StringType;

final class ProblemDetailsDocument
{
    private const MEDIA_TYPE = 'application/problem+json';

    private const FIRST_ERROR_STATUS = 400;

    private const STATUS_DESCRIPTIONS = [
        401 => 'Missing, invalid or expired credentials',
        404 => 'The resource does not exist',
        409 => 'The request conflicts with the current state',
    ];

    private const EXTRA_STATUSES = [
        'admin.login' => [401],
        'admin.orders.show' => [404],
        'admin.products.destroy' => [404],
        'admin.products.restore' => [404, 409],
        'admin.products.show' => [404],
        'admin.products.stock-adjustments.store' => [404, 409],
        'admin.products.store' => [409],
        'admin.products.update' => [404, 409],
        'orders.show' => [404],
        'products.show' => [404],
    ];

    public function __invoke(OpenApi $document): void
    {
        $problem = $document->components->addSchema('Problem', Schema::fromType($this->problemType()));

        foreach ($document->components->responses as $response) {
            $this->asProblem($response, $problem);
        }

        foreach ($document->paths as $path) {
            foreach ($path->operations as $operation) {
                $this->addMissingStatuses($operation, $problem);

                foreach ($operation->responses as $response) {
                    if ($response instanceof Response && (int) $response->code >= self::FIRST_ERROR_STATUS) {
                        $this->asProblem($response, $problem);
                    }
                }
            }
        }
    }

    private function addMissingStatuses($operation, Reference $problem): void
    {
        $documented = array_map(
            fn ($response): int => $response instanceof Response ? (int) $response->code : 0,
            $operation->responses,
        );

        foreach (self::EXTRA_STATUSES[$operation->operationId] ?? [] as $status) {
            if (! in_array($status, $documented, true)) {
                $operation->addResponse($this->asProblem(
                    Response::make($status)->setDescription(self::STATUS_DESCRIPTIONS[$status]),
                    $problem,
                ));
            }
        }
    }

    private function asProblem(Response $response, Reference $problem): Response
    {
        $response->content = [self::MEDIA_TYPE => $problem];

        return $response;
    }

    private function problemType(): ObjectType
    {
        $error = (new ObjectType)
            ->addProperty('location', (new StringType)->setDescription('Where the problem is, such as body.items.0.quantity or header.Idempotency-Key'))
            ->addProperty('code', (new StringType)->setDescription('Stable machine readable reason'))
            ->setRequired(['location', 'code']);

        return (new ObjectType)
            ->addProperty('status', new IntegerType)
            ->addProperty('title', new StringType)
            ->addProperty('code', (new StringType)->enum(array_map(fn (ErrorCode $code): string => $code->value, ErrorCode::cases())))
            ->addProperty('requestId', new StringType)
            ->addProperty('errors', (new ArrayType)->setItems($error))
            ->setRequired(['status', 'title', 'code', 'requestId']);
    }
}

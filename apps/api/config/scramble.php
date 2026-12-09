<?php

use Dedoc\Scramble\Http\Middleware\RestrictedDocsAccess;
use Dedoc\Scramble\OpenApiVersion;
use Dedoc\Scramble\SecurityDocumentation\MiddlewareAuthSecurityStrategy;

return [
    'api_path' => 'api',
    'api_domain' => null,
    'export_path' => 'openapi.json',
    'openapi_version' => OpenApiVersion::V3_1,
    'info' => [
        'version' => env('API_VERSION', '1.0.0'),
        'description' => 'MiniShop product catalog and cart API.',
    ],
    'ui' => ['title' => 'MiniShop API'],
    'renderer' => 'swagger',
    'renderers' => [
        'swagger' => ['view' => 'swagger-ui'],
    ],
    'servers' => null,
    'middleware' => [
        'web',
        RestrictedDocsAccess::class,
    ],
    'security_strategy' => MiddlewareAuthSecurityStrategy::class,
];

<?php

use App\Providers\ApiDocumentationServiceProvider;
use App\Providers\AppServiceProvider;
use App\Providers\RateLimitServiceProvider;

return [
    AppServiceProvider::class,
    ApiDocumentationServiceProvider::class,
    RateLimitServiceProvider::class,
];

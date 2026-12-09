<?php

namespace App\Providers;

use App\Support\Documentation\ApiGroups;
use App\Support\Documentation\ProblemDetailsDocument;
use Dedoc\Scramble\Scramble;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class ApiDocumentationServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        Gate::define('viewApiDocs', fn ($user = null): bool => (bool) config('minishop.docs_enabled'));

        Scramble::resolveTagsUsing(new ApiGroups);
        Scramble::configure()->withTags(ApiGroups::tags());
        Scramble::afterOpenApiGenerated(new ProblemDetailsDocument);
    }
}

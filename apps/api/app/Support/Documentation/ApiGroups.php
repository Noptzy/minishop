<?php

namespace App\Support\Documentation;

use Dedoc\Scramble\Support\Generator\Operation;
use Dedoc\Scramble\Support\Generator\Tag;
use Dedoc\Scramble\Support\RouteInfo;
use Illuminate\Support\Str;

final class ApiGroups
{
    private const GROUPS = [
        'Catalog' => [
            'description' => 'Public product browsing: search, filter by category and see product details. No login needed.',
            'routes' => ['products.', 'categories.'],
        ],
        'Reviews' => [
            'description' => 'Customer ratings and comments. Anyone can read them. Posting a review needs an Idempotency-Key header so a retry never counts twice.',
            'routes' => ['reviews.'],
        ],
        'Orders' => [
            'description' => 'Public checkout and order lookup. Checkout needs an Idempotency-Key header so a retry never creates a second order.',
            'routes' => ['orders.'],
        ],
        'Admin: Authentication' => [
            'description' => 'Admin sign in and sign out. Send the returned token as a Bearer token, or use the Authorize button.',
            'routes' => ['admin.login', 'admin.logout', 'admin.me'],
        ],
        'Admin: Dashboard' => [
            'description' => 'Sales totals compared with the previous period, a daily trend, best sellers, sales per category and stock health.',
            'routes' => ['admin.dashboard.'],
        ],
        'Admin: Products' => [
            'description' => 'Create, edit, delete and restore products, adjust stock, and see one product\'s sales per day against the period before. Edits must send the current version.',
            'routes' => ['admin.products.'],
        ],
        'Admin: Product Images' => [
            'description' => 'Upload a product photo (WebP, JPEG or PNG, up to 5 MB) and get back the URL to use in imageUrls.',
            'routes' => ['admin.product-images.'],
        ],
        'Admin: Orders' => [
            'description' => 'Browse and inspect the orders that buyers placed.',
            'routes' => ['admin.orders.'],
        ],
        'Admin: Audit Logs' => [
            'description' => 'History of every change an admin made.',
            'routes' => ['admin.audit-logs.'],
        ],
    ];

    public static function names(): array
    {
        return array_keys(self::GROUPS);
    }

    public static function tags(): array
    {
        return array_map(
            fn (string $name): Tag => new Tag($name, self::GROUPS[$name]['description']),
            self::names(),
        );
    }

    public function __invoke(RouteInfo $routeInfo, Operation $operation): array
    {
        $routeName = (string) $routeInfo->route->getName();

        foreach (self::GROUPS as $name => $group) {
            foreach ($group['routes'] as $prefix) {
                if (str_starts_with($routeName, $prefix)) {
                    return [$name];
                }
            }
        }

        return [Str::headline(Str::before($routeName, '.'))];
    }
}

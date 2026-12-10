<?php

return [
    'admin' => [
        'email' => env('ADMIN_EMAIL', 'admin@gmail.com'),
        'password' => env('ADMIN_PASSWORD', 'minishop12345'),
        'password_min_length' => 12,
    ],
    'token_ttl_minutes' => (int) env('ADMIN_TOKEN_TTL_MINUTES', 480),
    'idempotency_ttl_minutes' => (int) env('IDEMPOTENCY_TTL_MINUTES', 10),
    'docs_enabled' => filter_var(env('API_DOCS_ENABLED', true), FILTER_VALIDATE_BOOL),
    'login_attempts_per_minute' => 5,
    'api_requests_per_minute' => 300,
    'report_timezone' => 'Asia/Jakarta',
    'reviews_per_minute' => 6,
    'uploads_per_minute' => 30,
    'body_limit_overrides' => [
        'api/v1/admin/product-images' => 6291456,
    ],
    'limits' => [
        'request_body_bytes' => 1048576,
        'list_offset_rows' => 10000,
        'list_count_cap' => 10000,
        'checkout_max_items' => 50,
        'checkout_max_quantity' => 99,
        'product_max_price' => 1000000000,
        'product_max_stock' => 1000000,
        'product_max_images' => 10,
        'stock_adjustment_max' => 100000,
        'low_stock_threshold' => 5,
        'dashboard_top_products' => 5,
        'review_comment_max' => 1000,
        'product_image_max_kilobytes' => 5120,
        'product_image_min_pixels' => 200,
        'product_image_max_pixels' => 4096,
    ],
];

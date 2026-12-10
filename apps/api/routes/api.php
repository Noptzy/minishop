<?php

use App\Http\Controllers\Api\V1\Admin\Audit\ListAuditLogsController;
use App\Http\Controllers\Api\V1\Admin\Auth\LoginController;
use App\Http\Controllers\Api\V1\Admin\Auth\LogoutController;
use App\Http\Controllers\Api\V1\Admin\Auth\MeController;
use App\Http\Controllers\Api\V1\Admin\Dashboard\ShowDashboardController;
use App\Http\Controllers\Api\V1\Admin\Orders\ListAdminOrdersController;
use App\Http\Controllers\Api\V1\Admin\ProductImages\StoreProductImageController;
use App\Http\Controllers\Api\V1\Admin\Products\AdjustProductStockController;
use App\Http\Controllers\Api\V1\Admin\Products\CreateProductController;
use App\Http\Controllers\Api\V1\Admin\Products\DeleteProductController;
use App\Http\Controllers\Api\V1\Admin\Products\ListAdminProductsController;
use App\Http\Controllers\Api\V1\Admin\Products\RestoreProductController;
use App\Http\Controllers\Api\V1\Admin\Products\ShowAdminProductController;
use App\Http\Controllers\Api\V1\Admin\Products\ShowProductInsightsController;
use App\Http\Controllers\Api\V1\Admin\Products\UpdateProductController;
use App\Http\Controllers\Api\V1\Catalog\ListCategoriesController;
use App\Http\Controllers\Api\V1\Catalog\ListProductsController;
use App\Http\Controllers\Api\V1\Catalog\ShowProductController;
use App\Http\Controllers\Api\V1\Orders\PlaceOrderController;
use App\Http\Controllers\Api\V1\Orders\ShowOrderController;
use App\Http\Controllers\Api\V1\Reviews\CreateReviewController;
use App\Http\Controllers\Api\V1\Reviews\ListReviewsController;
use App\Http\Middleware\RequireIdempotencyKey;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->middleware('throttle:api')->group(function (): void {
    Route::get('products', ListProductsController::class)->name('products.index');
    Route::get('products/{product}', ShowProductController::class)->name('products.show');
    Route::get('categories', ListCategoriesController::class)->name('categories.index');
    Route::get('reviews', ListReviewsController::class)->name('reviews.index');
    Route::post('products/{product}/reviews', CreateReviewController::class)
        ->middleware(['throttle:reviews', RequireIdempotencyKey::class])
        ->name('reviews.store');
    Route::post('orders', PlaceOrderController::class)->middleware(RequireIdempotencyKey::class)->name('orders.store');
    Route::get('orders/{order}', ShowOrderController::class)->name('orders.show');

    Route::prefix('admin')->name('admin.')->group(function (): void {
        Route::post('login', LoginController::class)->middleware('throttle:admin-login')->name('login');

        Route::middleware('auth:sanctum')->group(function (): void {
            Route::post('logout', LogoutController::class)->name('logout');
            Route::get('me', MeController::class)->name('me');

            Route::get('dashboard', ShowDashboardController::class)->name('dashboard.show');

            Route::get('products', ListAdminProductsController::class)->name('products.index');
            Route::post('products', CreateProductController::class)
                ->middleware(RequireIdempotencyKey::class)
                ->name('products.store');
            Route::get('products/{product}', ShowAdminProductController::class)->name('products.show');
            Route::put('products/{product}', UpdateProductController::class)->name('products.update');
            Route::delete('products/{product}', DeleteProductController::class)->name('products.destroy');
            Route::get('products/{product}/insights', ShowProductInsightsController::class)->name('products.insights');
            Route::post('products/{product}/restore', RestoreProductController::class)->name('products.restore');
            Route::post('products/{product}/stock-adjustments', AdjustProductStockController::class)
                ->name('products.stock-adjustments.store');

            Route::post('product-images', StoreProductImageController::class)
                ->middleware('throttle:uploads')
                ->name('product-images.store');

            Route::get('orders', ListAdminOrdersController::class)->name('orders.index');
            Route::get('orders/{order}', ShowOrderController::class)->name('orders.show');

            Route::get('audit-logs', ListAuditLogsController::class)->name('audit-logs.index');
        });
    });
});

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('products', function (Blueprint $table): void {
            $table->unsignedBigInteger('sold_count')->default(0);
            $table->unsignedInteger('rating_count')->default(0);
            $table->unsignedBigInteger('rating_sum')->default(0);
            $table->index(['sold_count', 'id']);
        });

        DB::statement('UPDATE products SET sold_count = totals.sold FROM ('
            .'SELECT product_id, SUM(quantity) AS sold FROM order_items GROUP BY product_id'
            .') AS totals WHERE totals.product_id = products.id');
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table): void {
            $table->dropIndex(['sold_count', 'id']);
            $table->dropColumn(['sold_count', 'rating_count', 'rating_sum']);
        });
    }
};

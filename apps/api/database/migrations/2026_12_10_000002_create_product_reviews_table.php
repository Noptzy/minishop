<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('product_reviews', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignUlid('product_id')->constrained('products')->restrictOnDelete();
            $table->string('author_name', 80);
            $table->unsignedSmallInteger('rating');
            $table->text('comment')->nullable();
            $table->timestampTz('created_at')->useCurrent();
            $table->index(['product_id', 'created_at', 'id']);
            $table->index(['created_at', 'id']);
        });

        DB::statement('ALTER TABLE product_reviews ADD CONSTRAINT product_reviews_rating_range CHECK (rating BETWEEN 1 AND 5)');
    }

    public function down(): void
    {
        Schema::dropIfExists('product_reviews');
    }
};

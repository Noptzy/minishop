<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement('CREATE EXTENSION IF NOT EXISTS pg_trgm');

        Schema::create('products', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignUlid('category_id')->constrained('categories')->restrictOnDelete();
            $table->string('name', 160);
            $table->text('description');
            $table->unsignedBigInteger('price');
            $table->unsignedInteger('stock');
            $table->string('image_url', 2048)->nullable();
            $table->unsignedInteger('version')->default(1);
            $table->timestampsTz();
            $table->softDeletesTz();
            $table->index(['created_at', 'id']);
            $table->index(['name', 'id']);
            $table->index(['price', 'id']);
            $table->index(['category_id', 'created_at']);
        });

        DB::statement('ALTER TABLE products ADD CONSTRAINT products_price_range CHECK (price >= 0)');
        DB::statement('ALTER TABLE products ADD CONSTRAINT products_stock_range CHECK (stock >= 0 AND stock <= 1000000000)');
        DB::statement('CREATE UNIQUE INDEX products_name_active_unique ON products (lower(name)) WHERE deleted_at IS NULL');
        DB::statement('CREATE INDEX products_name_trigram_index ON products USING gin (name gin_trgm_ops)');
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
        DB::statement('DROP EXTENSION IF EXISTS pg_trgm');
    }
};

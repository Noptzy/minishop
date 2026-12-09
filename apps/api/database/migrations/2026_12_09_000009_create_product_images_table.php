<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('product_images', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->foreignUlid('product_id')->constrained('products')->cascadeOnDelete();
            $table->string('url', 2048);
            $table->unsignedSmallInteger('position');
            $table->timestampTz('created_at')->useCurrent();
            $table->unique(['product_id', 'position']);
        });

        DB::statement('ALTER TABLE product_images ADD CONSTRAINT product_images_position_range CHECK (position >= 0 AND position < 10)');

        DB::table('products')->whereNotNull('image_url')->orderBy('id')->each(function (object $product): void {
            DB::table('product_images')->insert([
                'id' => (string) Str::ulid(),
                'product_id' => $product->id,
                'url' => $product->image_url,
                'position' => 0,
                'created_at' => now(),
            ]);
        });

        Schema::table('products', function (Blueprint $table): void {
            $table->dropColumn('image_url');
        });
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $table): void {
            $table->string('image_url', 2048)->nullable();
        });

        DB::statement('UPDATE products SET image_url = (SELECT url FROM product_images WHERE product_id = products.id AND position = 0)');

        Schema::dropIfExists('product_images');
    }
};

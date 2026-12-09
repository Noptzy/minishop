<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table): void {
            $table->ulid('id')->primary();
            $table->string('customer_name', 120);
            $table->string('customer_phone', 32);
            $table->string('customer_address', 500);
            $table->unsignedBigInteger('total');
            $table->timestampTz('created_at')->useCurrent();
            $table->index(['created_at', 'id']);
            $table->index(['total', 'id']);
        });

        DB::statement('ALTER TABLE orders ADD CONSTRAINT orders_total_range CHECK (total >= 0)');
        DB::statement('CREATE INDEX orders_customer_name_trigram_index ON orders USING gin (customer_name gin_trgm_ops)');
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};

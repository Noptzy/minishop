<?php

namespace Tests\Feature\Database;

use App\Models\AuditLog;
use App\Models\Product;
use App\Models\User;
use Database\Seeders\AdminSeeder;
use Database\Seeders\AuditTrailSeeder;
use Database\Seeders\CategorySeeder;
use Database\Seeders\ProductSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

final class AuditTrailSeederTest extends TestCase
{
    use RefreshDatabase;

    private function seedCatalog(): void
    {
        $this->seed([CategorySeeder::class, ProductSeeder::class, AdminSeeder::class, AuditTrailSeeder::class]);
    }

    public function test_every_seeded_product_has_a_created_entry_by_the_admin(): void
    {
        $this->seedCatalog();

        $this->assertSame(Product::query()->count(), AuditLog::query()->count());

        foreach (AuditLog::query()->get() as $log) {
            $this->assertSame('created', $log->action);
            $this->assertSame('product', $log->entity_type);
            $this->assertSame(User::query()->first()->id, $log->actor_id);
            $this->assertNull($log->before);
            $this->assertSame(Product::query()->findOrFail($log->entity_id)->name, $log->after['name']);
        }
    }

    public function test_running_it_again_does_not_duplicate_the_history(): void
    {
        $this->seedCatalog();
        $count = AuditLog::query()->count();

        $this->seed(AuditTrailSeeder::class);

        $this->assertSame($count, AuditLog::query()->count());
    }

    public function test_it_does_nothing_without_an_admin(): void
    {
        $this->seed([CategorySeeder::class, ProductSeeder::class, AuditTrailSeeder::class]);

        $this->assertSame(0, AuditLog::query()->count());
    }
}

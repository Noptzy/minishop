<?php

namespace Database\Seeders;

use App\Models\AuditLog;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;

class AuditTrailSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::query()->oldest('id')->first();

        if ($admin === null || AuditLog::query()->exists()) {
            return;
        }

        foreach (Product::query()->oldest('created_at')->get() as $product) {
            $log = new AuditLog([
                'actor_id' => $admin->id,
                'entity_type' => 'product',
                'entity_id' => $product->id,
                'action' => 'created',
                'before' => null,
                'after' => $product->auditSnapshot(withStock: true),
            ]);
            $log->created_at = $product->created_at;
            $log->save();
        }
    }
}

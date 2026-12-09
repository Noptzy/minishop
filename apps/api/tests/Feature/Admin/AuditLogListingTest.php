<?php

namespace Tests\Feature\Admin;

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;
use Tests\Testkit\Fixtures;

final class AuditLogListingTest extends TestCase
{
    use Fixtures, RefreshDatabase;

    private function entry(User $actor, string $entityId, string $action, int $daysAgo = 0): AuditLog
    {
        $log = AuditLog::query()->create([
            'actor_id' => $actor->id,
            'entity_type' => 'product',
            'entity_id' => $entityId,
            'action' => $action,
            'before' => null,
            'after' => ['name' => 'Meja'],
        ]);

        AuditLog::query()->whereKey($log->id)->update(['created_at' => now()->subDays($daysAgo)]);

        return $log;
    }

    public function test_it_lists_recent_entries_and_filters_by_entity(): void
    {
        $admin = $this->admin();
        $headers = $this->adminHeaders($admin);
        $target = (string) Str::ulid();

        $this->entry($admin, $target, 'created');
        $this->entry($admin, $target, 'updated');
        $this->entry($admin, (string) Str::ulid(), 'created');
        $this->entry($admin, $target, 'deleted', 10);

        $this->getJson('/api/v1/admin/audit-logs', $headers)->assertOk()->assertJsonCount(3, 'data');
        $this->getJson("/api/v1/admin/audit-logs?entityType=product&entityId={$target}", $headers)->assertJsonCount(2, 'data');
        $this->getJson("/api/v1/admin/audit-logs?entityId={$target}&range=all", $headers)
            ->assertJsonCount(3, 'data')
            ->assertJsonPath('data.0.after.name', 'Meja');
    }

    public function test_it_rejects_unknown_filters(): void
    {
        $headers = $this->adminHeaders();

        $this->getJson('/api/v1/admin/audit-logs?entityType=order', $headers)->assertStatus(422)->assertJsonFragment(['code' => 'IN']);
        $this->getJson('/api/v1/admin/audit-logs?entityId=nope', $headers)->assertStatus(422)->assertJsonFragment(['code' => 'ULID']);
        $this->getJson('/api/v1/admin/audit-logs?sort=action', $headers)->assertStatus(422);
    }
}

<?php

namespace Tests\Feature\Database;

use App\Models\User;
use App\Support\Audit\AuditLogger;
use Database\Seeders\AdminSeeder;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Testing\TestResponse;
use InvalidArgumentException;
use Tests\TestCase;

final class AdminSeederTest extends TestCase
{
    use RefreshDatabase;

    private const FIRST_PASSWORD = 'first-seeded-pass-1';

    private const SECOND_PASSWORD = 'second-seeded-pass-2';

    private function configureAdmin(string $email, string $password): void
    {
        config(['minishop.admin.email' => $email, 'minishop.admin.password' => $password]);
    }

    private function login(string $email, string $password): TestResponse
    {
        return $this->postJson('/api/v1/admin/login', ['email' => $email, 'password' => $password]);
    }

    public function test_the_default_admin_is_gmail_and_can_sign_in_after_a_full_seed(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->assertSame('admin@gmail.com', config('minishop.admin.email'));
        $this->login(config('minishop.admin.email'), config('minishop.admin.password'))
            ->assertOk()
            ->assertJsonStructure(['data' => ['token', 'expiresAt']]);
    }

    public function test_the_admin_is_created_once_and_seeding_again_changes_nothing(): void
    {
        $this->configureAdmin('Owner@Example.test', self::FIRST_PASSWORD);

        $this->seed(AdminSeeder::class);
        $id = User::query()->sole()->id;
        $hash = User::query()->sole()->password;
        $this->seed(AdminSeeder::class);

        $admin = User::query()->sole();
        $this->assertSame($id, $admin->id);
        $this->assertSame($hash, $admin->password);
        $this->assertSame('owner@example.test', $admin->email);
    }

    public function test_changing_the_credentials_turns_the_existing_admin_into_the_new_one(): void
    {
        $this->configureAdmin('old@example.test', self::FIRST_PASSWORD);
        $this->seed(AdminSeeder::class);
        $id = User::query()->sole()->id;

        $this->configureAdmin('new@example.test', self::SECOND_PASSWORD);
        $this->seed(AdminSeeder::class);

        $this->assertSame($id, User::query()->sole()->id);
        $this->login('old@example.test', self::FIRST_PASSWORD)->assertUnauthorized();
        $this->login('new@example.test', self::FIRST_PASSWORD)->assertUnauthorized();
        $this->login('new@example.test', self::SECOND_PASSWORD)->assertOk();
    }

    public function test_changing_only_the_password_takes_effect_on_the_next_seed(): void
    {
        $this->configureAdmin('same@example.test', self::FIRST_PASSWORD);
        $this->seed(AdminSeeder::class);

        $this->configureAdmin('same@example.test', self::SECOND_PASSWORD);
        $this->seed(AdminSeeder::class);

        $this->assertSame(1, User::query()->count());
        $this->login('same@example.test', self::FIRST_PASSWORD)->assertUnauthorized();
        $this->login('same@example.test', self::SECOND_PASSWORD)->assertOk();
    }

    public function test_old_tokens_stop_working_when_the_credentials_change(): void
    {
        $this->configureAdmin('old@example.test', self::FIRST_PASSWORD);
        $this->seed(AdminSeeder::class);
        $token = $this->login('old@example.test', self::FIRST_PASSWORD)->json('data.token');
        $this->withToken($token)->getJson('/api/v1/admin/me')->assertOk();

        $this->configureAdmin('new@example.test', self::SECOND_PASSWORD);
        $this->seed(AdminSeeder::class);
        $this->app['auth']->forgetGuards();

        $this->withToken($token)->getJson('/api/v1/admin/me')->assertUnauthorized();
        $this->assertSame(0, User::query()->sole()->tokens()->count());
    }

    public function test_an_admin_with_history_can_still_be_renamed(): void
    {
        $this->configureAdmin('old@example.test', self::FIRST_PASSWORD);
        $this->seed(AdminSeeder::class);
        $admin = User::query()->sole();
        app(AuditLogger::class)->record($admin, 'product', '01jzzzzzzzzzzzzzzzzzzzzzzz', 'created', null, ['name' => 'x']);

        $this->configureAdmin('new@example.test', self::SECOND_PASSWORD);
        $this->seed(AdminSeeder::class);

        $this->assertSame('new@example.test', $admin->fresh()->email);
    }

    public function test_a_password_shorter_than_the_minimum_is_refused_and_nothing_is_written(): void
    {
        $this->configureAdmin('short@example.test', 'tooshort');

        $this->expectException(InvalidArgumentException::class);

        try {
            $this->seed(AdminSeeder::class);
        } finally {
            $this->assertSame(0, User::query()->count());
        }
    }
}

<?php

namespace Tests\Feature\Resilience;

use Illuminate\Database\Connection;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;
use Tests\Testkit\SimulatesDatabaseOutage;

final class DatabaseSessionTest extends TestCase
{
    use SimulatesDatabaseOutage;

    public function test_every_session_starts_with_the_configured_timeouts(): void
    {
        $this->assertSame('5s', DB::selectOne('SHOW statement_timeout')->statement_timeout);
        $this->assertSame('10s', DB::selectOne('SHOW idle_in_transaction_session_timeout')->idle_in_transaction_session_timeout);
    }

    public function test_a_new_session_after_a_purge_keeps_the_timeouts(): void
    {
        DB::purge('pgsql');

        $this->assertSame('5s', DB::selectOne('SHOW statement_timeout')->statement_timeout);
    }

    public function test_resolving_the_connection_never_touches_the_network(): void
    {
        $this->loseTheDatabase();

        $this->assertInstanceOf(Connection::class, DB::connection('pgsql'));
    }
}

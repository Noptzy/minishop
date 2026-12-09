<?php

namespace Tests\Testkit;

use Illuminate\Support\Facades\DB;

trait SimulatesDatabaseOutage
{
    protected function loseTheDatabase(string $host = '127.0.0.1', int $port = 1): void
    {
        config([
            'database.connections.pgsql.host' => $host,
            'database.connections.pgsql.port' => $port,
        ]);

        DB::purge('pgsql');
    }
}

<?php

namespace Tests\Feature\Health;

use Tests\TestCase;

final class ReadinessTest extends TestCase
{
    public function test_readiness_is_ok_while_the_database_answers(): void
    {
        $this->getJson('/ready')->assertOk()->assertExactJson(['status' => 'ready']);
    }

    public function test_liveness_does_not_depend_on_the_database(): void
    {
        $this->get('/up')->assertOk();
    }
}

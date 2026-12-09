<?php

namespace Tests\Unit;

use App\Support\Idempotency\RequestFingerprint;
use PHPUnit\Framework\TestCase;

final class RequestFingerprintTest extends TestCase
{
    public function test_key_order_does_not_change_the_fingerprint(): void
    {
        $this->assertSame(
            RequestFingerprint::of(['a' => 1, 'b' => ['x' => 1, 'y' => 2]]),
            RequestFingerprint::of(['b' => ['y' => 2, 'x' => 1], 'a' => 1]),
        );
    }

    public function test_list_order_changes_the_fingerprint(): void
    {
        $this->assertNotSame(
            RequestFingerprint::of(['items' => [1, 2]]),
            RequestFingerprint::of(['items' => [2, 1]]),
        );
    }

    public function test_any_value_change_changes_the_fingerprint(): void
    {
        $this->assertNotSame(
            RequestFingerprint::of(['quantity' => 1]),
            RequestFingerprint::of(['quantity' => 2]),
        );
    }

    public function test_unicode_and_empty_payloads_are_supported(): void
    {
        $this->assertSame(64, strlen(RequestFingerprint::of([])));
        $this->assertSame(64, strlen(RequestFingerprint::of(['nama' => 'Jalan Ke Pasar 🛒'])));
    }
}

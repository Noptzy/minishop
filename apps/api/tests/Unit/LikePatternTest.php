<?php

namespace Tests\Unit;

use App\Support\Listing\LikePattern;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class LikePatternTest extends TestCase
{
    #[DataProvider('terms')]
    public function test_it_escapes_like_metacharacters(string $term, string $expected): void
    {
        $this->assertSame($expected, LikePattern::contains($term));
    }

    public static function terms(): array
    {
        return [
            'plain' => ['kaos', '%kaos%'],
            'percent' => ['100%', '%100\\%%'],
            'underscore' => ['a_b', '%a\\_b%'],
            'backslash' => ['a\\b', '%a\\\\b%'],
            'emoji' => ['🛒', '%🛒%'],
        ];
    }
}

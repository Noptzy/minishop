<?php

namespace App\Support\Listing;

final class LikePattern
{
    public static function contains(string $term): string
    {
        return '%'.addcslashes($term, '\\%_').'%';
    }
}

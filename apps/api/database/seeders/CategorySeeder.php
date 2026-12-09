<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    private const CATEGORIES = [
        'elektronik' => 'Elektronik',
        'fashion' => 'Fashion',
        'rumah-tangga' => 'Rumah Tangga',
        'olahraga' => 'Olahraga',
    ];

    public function run(): void
    {
        foreach (self::CATEGORIES as $slug => $name) {
            Category::query()->firstOrCreate(['slug' => $slug], ['name' => $name]);
        }
    }
}

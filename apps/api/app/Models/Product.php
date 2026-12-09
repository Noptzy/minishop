<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

#[Fillable(['category_id', 'name', 'description', 'price', 'stock', 'version'])]
class Product extends Model
{
    use HasUlids, SoftDeletes;

    protected function casts(): array
    {
        return [
            'price' => 'integer',
            'stock' => 'integer',
            'version' => 'integer',
            'sold_count' => 'integer',
            'rating_count' => 'integer',
            'rating_sum' => 'integer',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class)->orderBy('position');
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(ProductReview::class);
    }

    public function ratingAverage(): ?float
    {
        return $this->rating_count === 0 ? null : round($this->rating_sum / $this->rating_count, 1);
    }

    public function imageUrls(): array
    {
        return $this->images->map(fn (ProductImage $image): string => $image->url)->all();
    }

    public function auditSnapshot(bool $withStock = false): array
    {
        $snapshot = [
            'name' => $this->name,
            'description' => $this->description,
            'price' => $this->price,
            'categoryId' => $this->category_id,
            'imageUrls' => $this->imageUrls(),
            'version' => $this->version,
        ];

        return $withStock ? $snapshot + ['stock' => $this->stock] : $snapshot;
    }
}

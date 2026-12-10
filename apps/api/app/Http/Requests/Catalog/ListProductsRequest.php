<?php

namespace App\Http\Requests\Catalog;

use App\Http\Requests\ListRequest;
use App\Support\Listing\ProductFilters;

final class ListProductsRequest extends ListRequest
{
    private const PRICE_CAP = 1_000_000_000;

    protected function sortColumns(): array
    {
        return ['createdAt' => 'created_at', 'name' => 'name', 'price' => 'price', 'sold' => 'sold_count'];
    }

    protected function prepareForValidation(): void
    {
        $inStock = $this->query('inStock');

        if (is_string($inStock) && in_array(strtolower($inStock), ['true', 'false'], true)) {
            $this->query->set('inStock', strtolower($inStock) === 'true' ? '1' : '0');
        }
    }

    protected function filterRules(): array
    {
        return [
            'category' => ['sometimes', 'string', 'exists:categories,slug'],
            'minPrice' => ['sometimes', 'integer', 'min:0', 'max:'.self::PRICE_CAP],
            'maxPrice' => ['sometimes', 'integer', 'min:0', 'max:'.self::PRICE_CAP, ...($this->has('minPrice') ? ['gte:minPrice'] : [])],
            'minRating' => ['sometimes', 'integer', 'min:1', 'max:5'],
            'inStock' => ['sometimes', 'boolean'],
        ];
    }

    public function productFilters(): ProductFilters
    {
        $input = $this->validated();

        return new ProductFilters(
            minPrice: isset($input['minPrice']) ? (int) $input['minPrice'] : null,
            maxPrice: isset($input['maxPrice']) ? (int) $input['maxPrice'] : null,
            minRating: isset($input['minRating']) ? (int) $input['minRating'] : null,
            inStock: $this->boolean('inStock'),
        );
    }
}

<?php

namespace App\Http\Requests\Concerns;

trait ProductFields
{
    protected function productFieldRules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:160'],
            'description' => ['required', 'string', 'max:5000'],
            'price' => ['required', 'integer', 'min:0', 'max:'.config('minishop.limits.product_max_price')],
            'categoryId' => ['required', 'ulid', 'exists:categories,id'],
            'imageUrls' => ['nullable', 'array', 'max:'.config('minishop.limits.product_max_images')],
            'imageUrls.*' => ['required', 'url:http,https', 'max:2048', 'distinct'],
        ];
    }

    public function imageUrls(): array
    {
        return array_values($this->validated('imageUrls') ?? []);
    }

    protected function productFieldAttributes(): array
    {
        $input = $this->validated();

        return [
            'name' => $input['name'],
            'description' => $input['description'],
            'price' => (int) $input['price'],
            'category_id' => $input['categoryId'],
        ];
    }
}

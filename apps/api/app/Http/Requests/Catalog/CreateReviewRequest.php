<?php

namespace App\Http\Requests\Catalog;

use App\Actions\Reviews\ReviewInput;
use App\Http\Requests\ApiFormRequest;

final class CreateReviewRequest extends ApiFormRequest
{
    protected function prepareForValidation(): void
    {
        $this->merge(['authorName' => is_string($this->input('authorName')) ? trim($this->input('authorName')) : $this->input('authorName')]);
    }

    public function rules(): array
    {
        return [
            'authorName' => ['required', 'string', 'min:2', 'max:80'],
            'rating' => ['required', 'integer', 'between:1,5'],
            'comment' => ['nullable', 'string', 'max:'.config('minishop.limits.review_comment_max')],
        ];
    }

    public function toInput(string $productId): ReviewInput
    {
        $input = $this->validated();
        $comment = isset($input['comment']) ? trim($input['comment']) : null;

        return new ReviewInput(
            productId: $productId,
            authorName: $input['authorName'],
            rating: (int) $input['rating'],
            comment: $comment === '' ? null : $comment,
        );
    }
}

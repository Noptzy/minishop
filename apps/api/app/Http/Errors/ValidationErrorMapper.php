<?php

namespace App\Http\Errors;

use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

final class ValidationErrorMapper
{
    public function map(ValidationException $exception, Request $request): array
    {
        $source = $request->isMethod('GET') ? 'query' : 'body';
        $errors = [];

        foreach ($exception->validator->failed() as $field => $rules) {
            foreach (array_keys($rules) as $rule) {
                $errors[] = [
                    'location' => "{$source}.{$field}",
                    'code' => Str::upper(Str::snake((string) $rule)),
                ];
            }
        }

        return $errors;
    }
}

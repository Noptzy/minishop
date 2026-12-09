<?php

namespace App\Http\Requests;

use App\Support\Listing\DateRange;
use App\Support\Listing\ListQuery;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

abstract class ListRequest extends ApiFormRequest
{
    private const PAGE_SIZES = [10, 20, 50, 100];

    private const DEFAULT_PAGE_SIZE = 10;

    private const RANGES = ['1d', '7d', '30d', '365d', 'all', 'custom'];

    abstract protected function sortColumns(): array;

    abstract protected function filterRules(): array;

    protected function defaultRange(): ?string
    {
        return null;
    }

    public function rules(): array
    {
        return [...$this->listRules(), ...$this->rangeRules(), ...$this->filterRules()];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            $offset = ((int) $this->input('page', 1) - 1) * (int) $this->input('pageSize', self::DEFAULT_PAGE_SIZE);

            if ($offset > (int) config('minishop.limits.list_offset_rows')) {
                $validator->addFailure('page', 'OffsetTooLarge');
            }
        });
    }

    public function listQuery(): ListQuery
    {
        $input = $this->validated();
        $defaultRange = $this->defaultRange();

        return new ListQuery(
            page: (int) ($input['page'] ?? 1),
            pageSize: (int) ($input['pageSize'] ?? self::DEFAULT_PAGE_SIZE),
            sortColumn: $this->sortColumns()[$input['sort'] ?? 'createdAt'],
            direction: $input['order'] ?? 'desc',
            search: $input['q'] ?? null,
            range: $defaultRange === null
                ? null
                : DateRange::resolve($input['range'] ?? $defaultRange, $input['from'] ?? null, $input['to'] ?? null),
        );
    }

    private function listRules(): array
    {
        return [
            'page' => ['sometimes', 'integer', 'min:1'],
            'pageSize' => ['sometimes', 'integer', Rule::in(self::PAGE_SIZES)],
            'sort' => ['sometimes', 'string', Rule::in(array_keys($this->sortColumns()))],
            'order' => ['sometimes', 'string', Rule::in(['asc', 'desc'])],
            'q' => ['sometimes', 'nullable', 'string', 'min:2', 'max:100'],
        ];
    }

    private function rangeRules(): array
    {
        if ($this->defaultRange() === null) {
            return [];
        }

        return [
            'range' => ['sometimes', 'string', Rule::in(self::RANGES)],
            'from' => ['required_if:range,custom', 'nullable', 'date'],
            'to' => ['required_if:range,custom', 'nullable', 'date', 'after_or_equal:from'],
        ];
    }
}

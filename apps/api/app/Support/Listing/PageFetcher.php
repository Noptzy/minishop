<?php

namespace App\Support\Listing;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

final class PageFetcher
{
    public function fetch(Builder $query, ListQuery $list): Page
    {
        $cap = (int) config('minishop.limits.list_count_cap');

        $counted = DB::query()
            ->fromSub((clone $query)->reorder()->select('id')->limit($cap + 1)->toBase(), 'capped')
            ->count();

        $rows = (clone $query)
            ->orderBy($list->sortColumn, $list->direction)
            ->orderBy('id', $list->direction)
            ->offset($list->offset())
            ->limit($list->pageSize + 1)
            ->get();

        return new Page(
            items: $rows->take($list->pageSize)->values(),
            page: $list->page,
            pageSize: $list->pageSize,
            totalPages: max(1, (int) ceil(min($counted, $cap) / $list->pageSize)),
            isTotalExact: $counted <= $cap,
            hasNext: $rows->count() > $list->pageSize,
        );
    }
}

<?php

namespace App\Http\Responses;

use App\Support\Listing\Page;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

final class PageResponse
{
    public const META_SHAPE = 'array{page: int, pageSize: int, totalPages: int, isTotalExact: bool, hasNext: bool}';

    public static function make(Page $page, string $resourceClass, Request $request): JsonResponse
    {
        $response = response()->json([
            'data' => $resourceClass::collection($page->items)->resolve($request),
            'meta' => [
                'page' => $page->page,
                'pageSize' => $page->pageSize,
                'totalPages' => $page->totalPages,
                'isTotalExact' => $page->isTotalExact,
                'hasNext' => $page->hasNext,
            ],
        ]);

        $response->setEtag(md5((string) $response->getContent()));
        $response->headers->set('Cache-Control', 'private, max-age=0');
        $response->isNotModified($request);

        return $response;
    }
}

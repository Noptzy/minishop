<?php

namespace App\Actions\ProductImages;

use App\Exceptions\ApiException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

final class StoreProductImage
{
    private const DISK = 'product-images';

    private const RETRY_AFTER_SECONDS = 2;

    public function execute(UploadedFile $file): StoredProductImage
    {
        $contents = $file->get();
        $size = getimagesizefromstring($contents) ?: throw ApiException::badRequest();
        $name = hash('sha256', $contents).'.'.$file->guessExtension();
        $disk = Storage::disk(self::DISK);

        if (! $disk->exists($name) && ! $disk->put($name, $contents)) {
            throw ApiException::unavailable(self::RETRY_AFTER_SECONDS);
        }

        return new StoredProductImage($disk->url($name), $size[0], $size[1], strlen($contents));
    }
}

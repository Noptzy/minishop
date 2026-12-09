<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\ApiFormRequest;
use Illuminate\Http\UploadedFile;

final class StoreProductImageRequest extends ApiFormRequest
{
    public function rules(): array
    {
        $limits = config('minishop.limits');

        return [
            'image' => [
                'required',
                'file',
                'max:'.$limits['product_image_max_kilobytes'],
                'mimetypes:image/webp,image/jpeg,image/png',
                'dimensions:min_width='.$limits['product_image_min_pixels']
                    .',min_height='.$limits['product_image_min_pixels']
                    .',max_width='.$limits['product_image_max_pixels']
                    .',max_height='.$limits['product_image_max_pixels'],
            ],
        ];
    }

    public function uploadedImage(): UploadedFile
    {
        return $this->file('image');
    }
}

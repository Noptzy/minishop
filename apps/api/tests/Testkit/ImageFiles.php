<?php

namespace Tests\Testkit;

use Illuminate\Http\UploadedFile;

trait ImageFiles
{
    protected function pngBytes(int $width, int $height, int $paddedToBytes = 0): string
    {
        $rows = str_repeat("\0".str_repeat("\0", $width), $height);
        $png = "\x89PNG\r\n\x1a\n"
            .$this->pngChunk('IHDR', pack('NNCCCCC', $width, $height, 8, 0, 0, 0, 0))
            .$this->pngChunk('IDAT', gzcompress($rows, 9))
            .$this->pngChunk('IEND', '');

        return $png.str_repeat("\0", max(0, $paddedToBytes - strlen($png)));
    }

    protected function realUpload(string $bytes, string $name): UploadedFile
    {
        $path = tempnam(sys_get_temp_dir(), 'upload');
        file_put_contents($path, $bytes);
        $this->beforeApplicationDestroyed(fn () => @unlink($path));

        return new UploadedFile($path, $name, null, null, true);
    }

    protected function pngUpload(int $width = 600, int $height = 400, int $paddedToBytes = 0, string $name = 'photo.png'): UploadedFile
    {
        return $this->realUpload($this->pngBytes($width, $height, $paddedToBytes), $name);
    }

    protected function seededWebpUpload(): UploadedFile
    {
        return new UploadedFile(
            public_path('images/products/blender-portable-600-ml-1.webp'),
            'blender.webp',
            null,
            null,
            true,
        );
    }

    private function pngChunk(string $type, string $data): string
    {
        return pack('N', strlen($data)).$type.$data.pack('N', crc32($type.$data));
    }
}

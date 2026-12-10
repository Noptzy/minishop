<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\ProductReview;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class ReviewSeeder extends Seeder
{
    private const RANDOM_SEED = 20261210;

    private const DAYS = 40;

    private const MIN_REVIEWS = 5;

    private const MAX_REVIEWS = 13;

    private const NO_COMMENT_ONE_IN = 6;

    private const AUTHORS = [
        'Budi S.', 'Siti Rahmawati', 'Agus Prasetyo', 'Dewi L.', 'Rizky Ramadhan', 'Putri Ayu',
        'Hendra G.', 'Nur Aini', 'Fajar Nugroho', 'Maya Anggraini', 'Dimas Saputra', 'Rina Marlina',
        'Andi Wijaya', 'Lestari', 'Yoga Pratama', 'Intan Permata', 'Bayu Setiawan', 'Citra Dewi',
    ];

    private const WEIGHTS = [5 => 52, 4 => 28, 3 => 12, 2 => 5, 1 => 3];

    private const COMMENTS = [
        'elektronik' => [
            5 => ['Suaranya jernih dan baterai awet, sesuai deskripsi.', 'Kualitas bagus untuk harganya, pengisian cepat.', 'Barang original dan berfungsi normal, puas banget.'],
            4 => ['Bagus dan nyaman dipakai, hanya kotaknya agak penyok.', 'Fiturnya lengkap, sedikit lama saat pertama dipasangkan.'],
            3 => ['Lumayan untuk harian, tapi tidak sebagus yang saya harapkan.'],
            2 => ['Baterai cepat habis dibanding yang tertulis.'],
            1 => ['Kurang cocok untuk saya, fungsinya terganggu.'],
        ],
        'fashion' => [
            5 => ['Bahannya adem dan jahitannya rapi, ukuran pas.', 'Modelnya bagus dan warnanya sesuai foto.', 'Nyaman dipakai seharian, pasti beli lagi.'],
            4 => ['Bagus, hanya ukurannya sedikit lebih besar dari biasanya.', 'Bahan halus, pengerjaan cukup rapi.'],
            3 => ['Standar saja, sesuai harga.'],
            2 => ['Warna sedikit berbeda dari foto.'],
            1 => ['Ukuran tidak sesuai tabel, jadi tidak bisa dipakai.'],
        ],
        'rumah-tangga' => [
            5 => ['Praktis dan awet, sangat membantu di dapur.', 'Hasilnya memuaskan dan mudah dibersihkan.', 'Sesuai gambar, kualitas bahan terasa kuat.'],
            4 => ['Bagus untuk keperluan harian, suaranya agak berisik.', 'Fungsinya baik, kemasan bisa lebih rapi.'],
            3 => ['Cukup berguna, tapi daya tahannya belum terlihat.'],
            2 => ['Cepat longgar setelah beberapa kali pakai.'],
            1 => ['Tidak sesuai harapan, sebagian bagian cacat.'],
        ],
        'olahraga' => [
            5 => ['Nyaman dan tidak licin saat dipakai olahraga.', 'Kualitas mantap, cocok untuk latihan di rumah.', 'Tahan banting dan terasa kokoh.'],
            4 => ['Bagus, hanya bau bahan di awal pemakaian.', 'Sesuai kebutuhan latihan, pengemasan aman.'],
            3 => ['Biasa saja, masih bisa dipakai.'],
            2 => ['Kurang kokoh untuk beban berat.'],
            1 => ['Rusak saat pertama dipakai.'],
        ],
    ];

    public function run(): void
    {
        if (ProductReview::query()->exists()) {
            return;
        }

        mt_srand(self::RANDOM_SEED);

        DB::transaction(function (): void {
            foreach (Product::query()->with('category')->orderBy('name')->get() as $product) {
                $this->reviewProduct($product);
            }
        });
    }

    private function reviewProduct(Product $product): void
    {
        $count = mt_rand(self::MIN_REVIEWS, self::MAX_REVIEWS);
        $sum = 0;

        for ($index = 0; $index < $count; $index++) {
            $rating = $this->rating();
            $sum += $rating;
            $this->createReview($product, $rating);
        }

        Product::query()->whereKey($product->id)->update(['rating_count' => $count, 'rating_sum' => $sum]);
    }

    private function createReview(Product $product, int $rating): void
    {
        $pool = self::COMMENTS[$product->category->slug] ?? self::COMMENTS['elektronik'];
        $comments = $pool[$rating];
        $hasComment = mt_rand(1, self::NO_COMMENT_ONE_IN) !== 1;

        $review = new ProductReview([
            'product_id' => $product->id,
            'author_name' => self::AUTHORS[mt_rand(0, count(self::AUTHORS) - 1)],
            'rating' => $rating,
            'comment' => $hasComment ? $comments[mt_rand(0, count($comments) - 1)] : null,
        ]);
        $review->created_at = Carbon::now()->subDays(mt_rand(0, self::DAYS))->subMinutes(mt_rand(0, 1439));
        $review->save();
    }

    private function rating(): int
    {
        $roll = mt_rand(1, array_sum(self::WEIGHTS));

        foreach (self::WEIGHTS as $rating => $weight) {
            $roll -= $weight;

            if ($roll <= 0) {
                return $rating;
            }
        }

        return 5;
    }
}

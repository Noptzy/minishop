# Penggunaan AI

## Tools AI yang dipakai

| Tool | Dipakai untuk |
|---|---|
| Claude Code (CLI), model Claude Sonnet 5.5 | Merancang, menulis, dan menguji backend (`apps/api`), Docker, dan dokumentasi |
| Context7 (`ctx7`) | Membaca dokumentasi terbaru Laravel, Sanctum, Scramble, FrankenPHP, moon, dan Swagger UI sebelum menulis kode terkait |
| Skill kustom milik saya (`noptzy-start`, `noptzy-backend-common`, `noptzy-load-chaos`, `grill-me`) | Aturan kode, kontrak error dan API, desain kegagalan, pengujian kasus terburuk, dan sesi tanya-jawab untuk memutuskan desain sebelum satu baris kode ditulis |
| MCP BoardUI | Sudah terhubung untuk UI dashboard, tetapi belum dipakai karena frontend belum dikerjakan |

Kode dari AI tidak hanya dibaca: setiap bagian diuji ke PostgreSQL sungguhan (212 test unit dan fitur, 9 test konkurensi dan kegagalan database), lalu dicoba lewat HTTP pada stack Docker yang berjalan.

## Kerangka prompt

Prompt di bawah memakai kerangka **RISE** (Role, Input, Steps, Expectation) dan praktik dari [panduan prompt engineering OpenAI](https://help.openai.com/en/articles/6654000-best-practices-for-prompt-engineering-with-the-openai-api):

- Instruksi diletakkan di awal, dan data dipisahkan dari instruksi dengan pemisah `###`.
- Format jawaban ditunjukkan lewat templat, bukan hanya dideskripsikan.
- Kriteria berupa angka yang bisa diuji, bukan kata samar seperti "aman" atau "cepat".
- Menyebut apa yang harus dilakukan, bukan hanya apa yang dilarang.
- Aturan dari skill noptzy dimasukkan utuh ke bagian Input sebagai syarat merge, lengkap dengan penyimpangan yang sudah disetujui.
- Prompt ditutup dengan perintah lengkap untuk langkah pertama.
- Dimulai tanpa contoh jawaban (zero-shot), dan templat hanya dipakai untuk mengunci format.

## Prompt 1: kurangi stok saat checkout tanpa oversell

```text
ROLE
Kamu senior backend engineer Laravel dan PostgreSQL yang ahli concurrency dan
idempotency untuk sistem e-commerce. Aturan proyek di bagian INPUT adalah syarat
merge: pekerjaan yang melanggarnya dianggap belum selesai.

INPUT
###
Proyek: MiniShop (katalog produk, keranjang, checkout, area admin).
Stack: Laravel 13 di FrankenPHP dan PostgreSQL 17. Seluruh sistem naik dengan satu
perintah `docker compose up --build -d`, dan perintah PHP berjalan di container.
Urutan kerja: backend lebih dulu, frontend menyusul.
Kebutuhan: checkout membuat order dan mengurangi stok. Admin membuat dan mengubah
produk lewat SPA yang berjalan di origin berbeda dari API.
Kondisi uji: 20 pembeli bersamaan memperebutkan 5 stok.

Aturan kode (skill /noptzy-start dan /noptzy-backend-common):
  1. Setiap berkas kurang dari 200 baris non-kosong, dan satu berkas satu tanggung jawab.
  2. Tanpa komentar sama sekali, termasuk docblock, TODO, dan kode yang dikomentari.
  3. Nama berkas dan folder kebab-case; nama kelas PHP mengikuti PSR-4.
  4. Nama menjelaskan maksud, dan angka ajaib diganti konstanta bernama yang memuat satuannya.
  5. Berkas test berada di folder test sendiri dan mencakup kasus terburuk, bukan hanya jalur normal.
  6. Repo tidak berisi berkas sementara atau skrip pengecek; folder baru hanya dibuat bila mewakili tanggung jawab baru.

Aturan arsitektur dan API (/noptzy-backend-common):
  7. Controller tipis: validasi lewat FormRequest, panggil satu use-case (satu kelas, satu metode execute), kembalikan Resource.
  8. Error selalu application/problem+json (RFC 9457) dengan code stabil dari sembilan kode yang diizinkan, requestId, dan tanpa field message.
  9. Respons 5xx hanya memuat status, code INTERNAL_ERROR, dan requestId; teks error, SQL, dan jalur berkas tetap di log.
 10. Error database dikenali lewat SQLSTATE, bukan lewat isi pesan.
 11. Dokumen OpenAPI 3.1 dibuat dari kode dengan operationId yang stabil; validasi berada di request type, dan nilai enum atau sort yang tidak dikenal menghasilkan 422.

Aturan desain kegagalan (/noptzy-backend-common):
 12. Penulisan beberapa tabel terjadi dalam satu transaksi; pengurangan stok memakai SQL atomik, bukan baca lalu tulis di kode.
 13. Endpoint yang mengubah data menerima Idempotency-Key dan menyimpannya bersama hasilnya; edit konkuren memakai kolom version (optimistic lock).
 14. Hanya serialization failure dan deadlock yang diulang, maksimal 3 kali dengan jitter.
 15. Setiap panggilan ke database punya batas waktu (statement_timeout 5 detik).
 16. Input terburuk divalidasi: kosong, terlalu panjang, unicode dan emoji, negatif dan nol, ID kembar dalam satu batch, dan JSON rusak.

Aturan keamanan (/noptzy-backend-common):
 17. Password di-hash dengan argon2id (19 MiB, 2 iterasi, paralelisme 1), minimal 12 karakter, dan tidak pernah masuk log.
 18. Rahasia tidak masuk repo, image, atau log; image berjalan sebagai user non-root.

Penyimpangan dari skill yang sudah disetujui:
  - Menggunakan Laravel.
  - Sanctum bearer token, bukan session cookie, karena SPA berada di origin berbeda.
  - ID memakai ULID, dan uang berupa bilangan bulat rupiah.
  - Idempotency-Key berlaku 10 menit, bukan 24 jam.
  - Satu admin dari seeder, tanpa register, reset password, dan role.
###

STEPS
1. Ajukan keputusan desain satu per satu (autentikasi admin, masa berlaku
   Idempotency-Key, penyimpanan riwayat perubahan), masing-masing dengan satu
   rekomendasi, lalu tunggu jawaban sebelum lanjut.
2. Tulis test konkurensi yang gagal lebih dulu: 20 pembeli untuk 5 stok,
   10 request dengan key yang sama, dan dua order dengan urutan item berlawanan.
3. Kurangi stok dengan satu UPDATE bersyarat per produk di dalam satu transaksi,
   dan simpan baris Idempotency-Key di transaksi yang sama.
4. Ambil nama dan harga produk dari database saat checkout.
5. Buat endpoint admin untuk produk: Idempotency-Key saat membuat, soft delete,
   kolom version, dan riwayat perubahan.
6. Regenerasi dokumen OpenAPI dan jalankan formatter sampai bersih.
7. Jalankan seluruh test sampai hijau, lalu coba lewat HTTP pada stack Docker.
8. Periksa setiap berkas yang disentuh terhadap aturan 1 sampai 18, dan perbaiki
   yang belum terpenuhi sebelum menjawab.

EXPECTATION
Format jawaban, dalam bahasa Indonesia dengan istilah teknis tetap Inggris,
dimulai langsung dari tabel keputusan:
  Keputusan : tabel (keputusan | pilihan | alasan), maksimal 8 baris
  Berkas    : daftar path yang dibuat atau diubah
  Bukti     : nama test dan hasilnya
  Checklist : aturan 1 sampai 18, masing-masing lulus atau tidak
Kriteria lulus:
  - tepat 5 order dari 20 pembeli
  - 1 order dari 10 request dengan key yang sama
  - 0 deadlock
  - stok tidak pernah di bawah 0
  - semua aturan 1 sampai 18 lulus

Mulai dengan keputusan pertama (autentikasi admin): tulis satu rekomendasi
beserta alasannya, lalu tunggu jawabanku sebelum menulis kode.
```

Yang dihasilkan dari prompt dan tanya-jawab lanjutannya:

- `apps/api/app/Actions/Orders/ReserveStock.php`: satu `UPDATE products SET stock = stock - ? ... WHERE id = ? AND deleted_at IS NULL AND stock >= ? RETURNING name, price` per produk. Item digabung dan diurutkan per id supaya tidak ada deadlock, dan harga serta nama selalu dari database, bukan dari request.
- `PlaceOrder` berjalan dalam satu transaksi bersama baris `Idempotency-Key` (`apps/api/app/Support/Idempotency/IdempotentExecutor.php`). Bila gagal, semuanya rollback. Key yang sama dengan isi yang sama mengembalikan order yang sama, dan isi yang berbeda ditolak `IDEMPOTENCY_KEY_REUSED`.
- `CHECK (stock >= 0)` di database sebagai jaring pengaman kedua.

Cara memverifikasi: `apps/api/tests/Concurrency/CheckoutConcurrencyTest.php` menjalankan proses PHP paralel ke PostgreSQL. Hasilnya: 20 pembeli rebutan 5 stok menjadi tepat 5 order, 10 request dengan key yang sama menjadi 1 order, urutan item yang berlawanan tidak deadlock, dan checkout bersamaan dengan pengurangan stok oleh admin tidak pernah membuat stok negatif.

## Prompt 2: produk salah dan kegagalan infrastruktur

```text
ROLE
Kamu senior backend engineer Laravel dan PostgreSQL yang terbiasa menguji
ketahanan sistem (failure dan chaos testing). Aturan proyek di bagian INPUT adalah
syarat merge: pekerjaan yang melanggarnya dianggap belum selesai.

INPUT
###
Proyek: MiniShop, Laravel 13 dan PostgreSQL 17 di FrankenPHP (Docker).
Kondisi saat ini: checkout mengurangi stok secara atomik dan memakai
Idempotency-Key. Test berjalan ke PostgreSQL sungguhan di container lewat PHPUnit,
dengan suite Unit, Feature, dan Concurrency.
Alat yang tersedia: PHPUnit, Docker Compose, dan psql.
Skenario yang diperiksa:
  A. Data produk berubah di tengah jalan: produk dihapus atau dipulihkan, harga
     berubah setelah order dibuat, stok habis, versi edit kedaluwarsa.
  B. Kegagalan infrastruktur: database mati, koneksi putus di tengah transaksi,
     baris terkunci transaksi lain, host database tidak terjangkau.

Aturan kode (gunakan /skill noptzy-start dan /noptzy-backend-common):
  1. Setiap berkas kurang dari 200 baris non-kosong, dan satu berkas satu tanggung jawab.
  2. Tanpa komentar sama sekali, termasuk docblock, TODO, dan kode yang dikomentari.
  3. Nama berkas dan folder kebab-case; nama kelas PHP mengikuti PSR-4.
  4. Berkas test berada di folder test sendiri dan mencakup kasus terburuk.
  5. Repo tidak berisi berkas sementara atau skrip pengecek; pekerjaan sekali jalan
     memakai migrasi, seeder, atau task yang sudah ada.

Aturan kontrak error (/noptzy-backend-common):
  6. Error selalu application/problem+json dengan code stabil dan requestId, tanpa
     field message.
  7. Respons 5xx hanya memuat status, code, dan requestId; teks error, SQL, nama
     host, dan jalur berkas tetap di log.
  8. Error database dikenali lewat SQLSTATE, bukan lewat isi pesan.

Aturan desain kegagalan (/noptzy-backend-common):
  9. Setiap panggilan ke database punya batas waktu: statement_timeout 5 detik.
 10. Saat database mati, readiness bernilai false, request gagal cepat dengan 503
     dan tidak menggantung, dan layanan pulih sendiri begitu database kembali.
 11. Penulisan beberapa langkah tidak boleh setengah jadi: satu transaksi, tanpa
     efek samping yang tertinggal saat gagal.
 12. Hanya serialization failure dan deadlock yang diulang, maksimal 3 kali dengan
     jitter; validasi, autentikasi, dan 4xx tidak pernah diulang.

Aturan pengujian (/noptzy-backend-common ):
 13. Setiap test file mencakup: jalur normal, tiap aturan validasi, tidak ditemukan
     dan konflik, setiap dependensi gagal bergantian (kode error yang benar dan
     tanpa efek samping parsial), tenggat terlewati, konkurensi, dan percobaan
     ulang.

Aturan chaos (/noptzy-load-chaos):
 14. Tiap eksperimen punya hipotesis dan kriteria lulus yang ditulis sebelum dijalankan.
 15. Eksperimen yang gagal adalah bug: perbaiki kodenya, tambahkan regression test di
     level terendah yang bisa menangkapnya (unit, lalu integrasi, lalu chaos), dan
     jalankan ulang.
 16. Restart Postgres: readiness false dalam 5 detik, pulih sendiri dalam 30 detik,
     dan aplikasi tidak perlu di-restart.

Penyimpangan dari skill yang sudah disetujui:
  - Tanpa staging, k6, dan Toxiproxy, karena proyek langsung berjalan sebagai produksi.
  - Chaos dijalankan lewat test PHPUnit di suite yang sudah ada, ditambah
    eksperimen manual `docker compose stop db` dan `start db`; tanpa suite, task,
    atau container baru khusus chaos.
###

STEPS
1. Tulis hipotesis dan kriteria lulus untuk setiap skenario A dan B dalam satu tabel.
2. Tulis satu test per skenario di suite yang sudah ada, lalu jalankan lebih dulu
   untuk melihat mana yang gagal (merah).
3. Untuk setiap test merah, tentukan penyebabnya, perbaiki, lalu jalankan ulang
   sampai hijau.
4. Suntikkan fault ke PostgreSQL asli: `pg_terminate_backend`, baris yang dikunci
   transaksi lain, dan host yang tidak terjangkau.
5. Uji secara manual skenario yang tidak bisa dibuktikan dari PHPUnit, dengan
   `docker compose stop db` lalu `start db`, pada stack yang berjalan.
6. Periksa setiap berkas yang disentuh terhadap aturan 1 sampai 16, perbarui README
   dan catatan keputusan, lalu perbaiki yang belum terpenuhi sebelum menjawab.

EXPECTATION
Format jawaban, dalam bahasa Indonesia dengan istilah teknis tetap Inggris,
dimulai langsung dari tabel hipotesis:
  Hipotesis : skenario | hipotesis | kriteria lulus
  Bug       : nomor | gejala | penyebab | perbaikan
  Bukti     : nama test, status sebelum dan sesudah perbaikan
  Manual    : skenario yang diuji manual dan hasilnya
  Checklist : aturan 1 sampai 16, masing-masing lulus atau tidak
Kriteria lulus:
  - kegagalan database selalu 503 dengan Retry-After dan tanpa detail internal
  - koneksi yang putus di tengah checkout tidak meninggalkan order maupun
    perubahan stok
  - retry dengan key yang sama menghasilkan tepat 1 order
  - request ke host yang tidak menjawab berakhir dalam 6 detik
  - semua aturan 1 sampai 16 lulus
Tandai "belum diverifikasi" pada setiap klaim yang belum punya bukti.

Mulai dengan langkah 1: tulis tabel hipotesis dan kriteria lulus untuk skenario A
dan B, lalu tulis test pertama yang gagal.
```

Yang dihasilkan: test kegagalan yang memicu masalah nyata, bukan hanya jalur normal. Tiga bug ditemukan dan diperbaiki:

1. Database mati menghasilkan HTTP 500. Sekarang 503 `UNAVAILABLE` dengan `Retry-After`, lewat pemetaan SQLSTATE di `apps/api/app/Http/Errors/ProblemRenderer.php`.
2. Host database yang tidak menjawab membuat request menggantung lebih dari 150 detik. Sekarang koneksi dibatasi 3 detik dan query 5 detik.
3. Timeout yang diatur lewat listener membuat boot gagal saat database mati. Ini hanya terlihat di stack asli (cache database), bukan di test. Sekarang diatur lewat `server_options` di `config/database.php`, dan ada `/ready` yang terpisah dari `/up`.

Cara memverifikasi:

- `apps/api/tests/Concurrency/DatabaseFailureTest.php` membunuh koneksi di tengah checkout dengan `pg_terminate_backend`. Tidak ada order atau perubahan stok yang tersisa, dan retry dengan key yang sama menghasilkan tepat satu order.
- Baris produk yang dikunci transaksi lain berakhir 503 dan pulih setelah lock dilepas.
- Produk yang dihapus, dipulihkan, atau diubah harganya sesudah order dibuat tidak merusak order lama (`tests/Feature/Orders/PlaceOrderProductChangesTest.php`).
- Eksperimen manual `docker compose stop db` lalu `start db`: API pulih sendiri tanpa restart.

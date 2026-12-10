<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="apps/web/public/brand/logo-dark.webp">
    <img alt="MiniShop — Product Catalog & Cart" src="apps/web/public/brand/logo.webp" width="320">
  </picture>
</p>

# MiniShop — Product Catalog & Cart

Katalog produk, keranjang, dan checkout untuk pembeli, plus dasbor admin untuk mengelola produk dan melihat pesanan.

- **Toko:** beranda, katalog dengan pencarian dan filter, detail produk dengan galeri dan ulasan, keranjang, checkout
- **Admin:** ringkasan penjualan dengan grafik, produk (tambah, ubah, hapus, atur stok, unggah foto), pesanan, riwayat perubahan

## Tech stack dan alasan

| Bagian | Pilihan | Alasan singkat |
|---|---|---|
| Backend | Laravel 13, PHP 8.4, REST API | Diwajibkan soal; migration, validasi, dan Sanctum tersedia bawaan |
| Database | PostgreSQL 17 | Row lock dan transaksi yang andal, jadi stok tidak pernah minus meski banyak pembeli checkout bersamaan |
| Runtime | FrankenPHP di Docker | Satu container untuk API, tanpa nginx |
| Auth admin | Laravel Sanctum (bearer token) | Satu admin, SPA di origin berbeda dari API |
| Dokumentasi API | Scramble (OpenAPI 3.1) + Swagger UI | Dibuat otomatis dari kode, selalu sama dengan implementasi |
| Frontend | React 19, TypeScript, Vite, Tailwind v4, BoardUI | Tipe API dihasilkan dari OpenAPI, jadi salah nama field langsung ketahuan saat typecheck; dark dan light mode |
| Data dan state | TanStack Router, Query, Store, Form, Table | Satu keluarga library yang tipenya saling nyambung, jadi state fitur tidak tersebar di `useState`. **Router:** halaman dan filter tinggal di URL, sehingga hasil pencarian bisa dibagikan dan tombol Back berfungsi. **Query:** data dari API (cache, loading, error, dan segar lagi setelah data diubah). **Store:** state kecil yang dipakai banyak komponen, seperti keranjang. **Form:** validasi form. **Table:** tabel admin |
| i18n | Paraglide | Semua teks antarmuka (sekitar 800 pesan) ada di `apps/web/messages/id.json`, bukan tertulis di dalam komponen. Teks diubah di satu tempat, komponen tetap hanya UI, dan salah nama pesan ketahuan saat typecheck. Saat ini baru bahasa Indonesia; menambah bahasa berarti menambah berkas pesan dan mendaftarkan locale-nya |
| Monorepo | moon, pnpm | Satu pintu untuk format, test, dan OpenAPI |

## Menjalankan

Cukup Docker (dengan Compose). PHP, Composer, dan Node lokal tidak diperlukan.

```
docker compose up --build -d
```

- Web (toko dan dasbor admin): <http://localhost:3000>, dasbor di `/auth/login`
- API: <http://localhost:8000>
- Dokumentasi API (Swagger UI): <http://localhost:8000/docs/api>, butuh internet untuk memuat aset. Untuk mencoba endpoint admin: `POST /admin/login`, salin `token`, klik **Authorize**
- Saat container naik: tunggu database sehat, migrate, seed, lalu cache config. Aman diulang, restart tidak mereset data
- Data seed: 4 kategori, 10 produk (masing-masing 3 foto), 1 admin, sekitar 50 pesanan demo, dan ulasan produk
- Admin demo: `admin@gmail.com` / `minishop12345` (hanya untuk demo)
- Reset total: `docker compose down -v`

Tidak perlu membuat berkas env. Untuk mengubah nilai bawaan, salin `.env.example` menjadi `.env` di root repo (satu-satunya berkas env). Variabel lain, seperti masa berlaku token dan batas waktu database, punya default di `docker-compose.yml`.

| Env | Default | Fungsi |
|---|---|---|
| `DB_PASSWORD` | `minishop-local-password` | Password Postgres |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | lihat di atas | Akun admin seeder (password minimal 12 karakter) |
| `WEB_ORIGIN` | `http://localhost:3000` | Origin yang diizinkan CORS |
| `VITE_API_URL` | `http://localhost:8000/api` | Alamat API yang ditanam ke build web |
| `APP_URL` | `http://localhost:8000` | Alamat publik API; dipakai untuk link foto produk saat seed |
| `API_DOCS_ENABLED` | `true` | Mematikan `/docs/api` bila `false` |

## Test dan pengembangan

```
pnpm install
pnpm moon run api:test              # unit + fitur, ke Postgres sungguhan di container
pnpm moon run api:test-concurrency  # proses paralel dan kegagalan database
pnpm moon run api:check             # format PHP (Pint)
pnpm moon run web:test              # Vitest
pnpm moon run web:build             # build produksi
pnpm --filter @minishop/web dev     # server dev di :3000, proxy /api ke :8000
```

Tes end-to-end (Playwright) berjalan di browser terhadap stack yang hidup, dari pembeli memesan sampai admin melihat pesanannya. Tes ini membuat pesanan dan ulasan, jadi jalankan hanya terhadap lingkungan demo:

```
E2E_BASE_URL=http://localhost:3000 E2E_API_URL=http://localhost:8000 E2E_ADMIN_EMAIL=... E2E_ADMIN_PASSWORD=... pnpm --filter @minishop/web e2e
```

## Konvensi kode

Kode ditulis dalam potongan kecil supaya mudah dibaca, di-review, dan dilanjutkan, baik oleh manusia maupun AI assistant.

- **Satu file, satu tanggung jawab.** Nama file sudah menjelaskan isinya, jadi mencari dan mengubah sesuatu hanya menyentuh sedikit tempat.
- **Di bawah 200 baris per file.** File pendek bisa dibaca sampai habis dengan cepat. Dengan AI assistant ini juga hemat token: cukup memuat file yang relevan, bukan satu file besar yang berisi banyak hal sekaligus.
- **Pull request maksimal 30 file.** Satu PR satu perubahan utuh yang bisa di-review sekali duduk. Dari 72 PR yang sudah di-merge, yang terbesar tepat 30 file.
- **UI dan logika dipisah.** Di frontend, file `.tsx` hanya tampilan dan logikanya di file `.ts` terpisah, sehingga bisa dites tanpa merender UI. Di backend, controller tipis: validasi lewat FormRequest, memanggil satu use-case (satu kelas, satu metode `execute`), lalu mengembalikan Resource.

Pengecualian batas 200 baris: berkas hasil generate, migrasi, dan seeder. Selain itu, 13 dari sekitar 930 berkas sumber melewatinya: komponen dasar BoardUI dan CSS tema (bawaan library), serta satu berkas test.

## Endpoint API

Prefix `/api/v1`. Sukses: `{ "data": ... }`, list: `{ "data": [...], "meta": {...} }`. Error: `application/problem+json`.

| Method | Path | Akses | Keterangan |
|---|---|---|---|
| GET | `/products` | publik | Filter `q`, `category` (slug), `minPrice`, `maxPrice`, `minRating`, `inStock`; urutan `sort` (`createdAt`/`name`/`price`/`sold`) dan `order`; halaman `page` dan `pageSize` |
| GET | `/products/{id}` | publik | Detail produk: kategori, jumlah terjual, rating, dan sebaran bintang |
| GET | `/categories` | publik | Daftar kategori |
| GET | `/reviews` | publik | Ulasan terbaru; filter `productId`, `rating` |
| POST | `/products/{id}/reviews` | publik, `Idempotency-Key` | Tulis ulasan (`authorName`, `rating` 1 sampai 5, `comment` opsional) |
| POST | `/orders` | publik, `Idempotency-Key` | Checkout dan kurangi stok, 201 |
| GET | `/orders/{id}` | publik | Ringkasan order |
| POST | `/admin/login` | publik | Mengembalikan bearer token (8 jam), dibatasi 5 percobaan per menit |
| POST | `/admin/logout` | admin | Mencabut token |
| GET | `/admin/me` | admin | Profil admin |
| GET | `/admin/products` | admin | Seperti publik, plus `trashed=without\|only\|with` |
| POST | `/admin/products` | admin, `Idempotency-Key` | Tambah produk; `imageUrls` berisi 0 sampai 10 link foto |
| POST | `/admin/product-images` | admin | Unggah satu foto (multipart, field `image`; WebP, JPEG, atau PNG, maksimal 5 MB); pakai `url` hasilnya di `imageUrls` |
| GET | `/admin/products/{id}` | admin | Detail, termasuk produk terhapus dan `version` |
| PUT | `/admin/products/{id}` | admin | Ubah produk; wajib kirim `version`; stok tidak bisa diubah di sini; `imageUrls` mengganti seluruh galeri |
| DELETE | `/admin/products/{id}` | admin | Soft delete |
| POST | `/admin/products/{id}/restore` | admin | Pulihkan produk |
| POST | `/admin/products/{id}/stock-adjustments` | admin | `delta` positif atau negatif; stok tidak bisa di bawah 0 |
| GET | `/admin/products/{id}/insights` | admin | Pendapatan, terjual, dan pesanan produk (`range` 7d/30d/90d) |
| GET | `/admin/orders` | admin | `range` (default `7d`), `q`, `productId`, `sort` (`createdAt`/`total`) |
| GET | `/admin/orders/{id}` | admin | Detail order termasuk alamat |
| GET | `/admin/dashboard` | admin | Ringkasan penjualan dan data grafik (`range` 7d/30d/90d) |
| GET | `/admin/audit-logs` | admin | Riwayat perubahan; filter `entityType`, `entityId`, `range` |

Contoh login admin (`POST /api/v1/admin/login`), lalu kirim `Authorization: Bearer <token>` ke endpoint `/admin/*`:

```
{ "email": "admin@gmail.com", "password": "..." }

200 OK
{ "data": { "token": "1|...", "expiresAt": "2026-12-09T22:39:51+00:00" } }
```

Contoh checkout:

```
POST /api/v1/orders
Idempotency-Key: 5b0f2c1e-0000-4000-8000-000000000001

{
  "customerName": "Budi Santoso",
  "customerPhone": "081234567890",
  "customerAddress": "Jl. Merdeka No. 1, Jakarta",
  "items": [{ "productId": "01m9d52afpsxpfvvbavxjk8bsm", "quantity": 3 }]
}
```

```
201 Created
{ "data": { "id": "01m9d...", "total": 37035, "items": [{ "productName": "...", "unitPrice": 12345, "quantity": 3, "subtotal": 37035 }], "createdAt": "..." } }
```

Contoh error (stok kurang):

```
422 Unprocessable Entity
{ "status": 422, "title": "Unprocessable Entity", "code": "VALIDATION_FAILED", "requestId": "01M9...",
  "errors": [{ "location": "body.items.0.quantity", "code": "INSUFFICIENT_STOCK" }] }
```

## Known limitations

- Keranjang disimpan di `localStorage`, jadi tidak ikut berpindah perangkat.
- Satu admin dari seeder; tidak ada register, reset password, atau role.
- Tidak ada payment, pengiriman, atau status order (sesuai batasan soal).
- Bila admin mengubah harga setelah pembeli melihatnya, checkout memakai harga terbaru; frontend memvalidasi ulang keranjang sebelum checkout.
- `Idempotency-Key` berlaku 10 menit; retry setelah itu dianggap order baru.
- Foto yang diunggah tidak dihapus otomatis bila akhirnya tidak dipakai produk.
- Dirancang untuk satu replika: migrate dijalankan saat boot dan rate limit memakai cache database.
- Password demo (database dan admin) tertulis di sini; ganti di lingkungan sungguhan dan set `API_DOCS_ENABLED=false`.
- Antarmuka baru tersedia dalam bahasa Indonesia.
- Belum ada CI dan belum ada deployment publik.

## Penggunaan AI

Lihat [AI_USAGE.md](AI_USAGE.md): tools yang dipakai dan dua prompt krusial (checkout dan pengurangan stok, serta kegagalan infrastruktur).

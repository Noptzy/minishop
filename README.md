<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="apps/web/public/brand/logo-dark.webp">
    <img alt="MiniShop — Product Catalog & Cart" src="apps/web/public/brand/logo.webp" width="320">
  </picture>
</p>

# MiniShop — Product Catalog & Cart

Katalog produk, keranjang, dan checkout, plus area admin untuk mengelola produk dan melihat order.

**Status:** backend (`apps/api`) dan frontend (`apps/web`) selesai dan teruji: toko untuk pembeli (beranda, katalog, detail produk dengan galeri dan ulasan, keranjang, checkout) dan dasbor admin (ringkasan dengan grafik, produk, pesanan, riwayat perubahan).

## Aset brand

Logo dan ikon ada di `apps/web/public/brand/` (webp transparan, nanti disajikan web di `/brand/...`):

| Berkas | Untuk |
|---|---|
| `logo.webp`, `logo-dark.webp` | Logo penuh (ikon, nama, dan slogan) untuk latar terang dan gelap |
| `icon-512.webp`, `icon-192.webp`, `icon-96.webp`, `icon-48.webp`, `icon-32.webp`, `icon-16.webp` | Ikon saja, transparan, ukuran favicon dan aplikasi |
| `icon-dark-512.webp` | Ikon saja untuk latar gelap |
| `icon-maskable-512.webp` | Ikon PWA maskable (latar solid, tanda dalam zona aman) |
| `apple-touch-icon-180.webp` | Ikon layar utama iOS (latar solid) |

## Tech stack dan alasan

| Bagian | Pilihan | Alasan singkat |
|---|---|---|
| Backend | Laravel 13, PHP 8.4, REST API | Diwajibkan soal; migration, validasi, dan Sanctum tersedia bawaan |
| Runtime | FrankenPHP mode klasik | Satu container, tanpa nginx; tiap request boot dari nol sehingga tidak ada state bocor antar request |
| Database | PostgreSQL 17 | Row lock dan penulis paralel sungguhan, sehingga stok bisa dijamin tidak oversell |
| Auth admin | Laravel Sanctum (bearer token) | Satu admin, SPA di origin berbeda (`:3000` dan `:8000`), tanpa cookie atau CSRF |
| Kontrak | Scramble (OpenAPI 3.1) + Swagger UI | Dokumen dibuat dari kode (tidak di-commit; ekspor dengan `pnpm moon run api:openapi` atau ambil dari `/docs/api.json`); ditampilkan dengan Swagger UI |
| Frontend | React 19, TanStack (Router, Query, Store, Form, Table), Vite, Tailwind v4, BoardUI | Seluruh state fitur lewat TanStack; UI dan logika dipisah; tipe API dihasilkan dari OpenAPI; dark dan light mode |
| Monorepo | moon 2.6.9 | Satu pintu untuk format, test, dan OpenAPI |

## Menjalankan

Cukup Docker (dengan Compose). PHP, Composer, dan Node lokal tidak diperlukan untuk menjalankan API.

```
docker compose up --build -d
```

- Web (toko dan dasbor admin): <http://localhost:3000>, dasbor di `/auth/login`
- API: <http://localhost:8000>, liveness `/up` (tidak menyentuh database), readiness `/ready` (503 bila database tidak terjangkau)
- Dokumentasi interaktif (Swagger UI): <http://localhost:8000/docs/api>, spesifikasi OpenAPI: `/docs/api.json`. Untuk mencoba endpoint admin: `POST /admin/login`, salin `token`, klik **Authorize**
- Aset Swagger UI dimuat dari CDN jsdelivr (versi dipin, dengan SRI), jadi halaman docs butuh internet
- Saat container naik: tunggu database sehat, `migrate`, seeder (idempoten, restart tidak mereset data), lalu cache config dan route
- Seed: 4 kategori, 10 produk dengan masing-masing 3 foto `.webp`, 1 admin, sekitar 50 pesanan demo selama 45 hari terakhir (supaya grafik dasbor berisi), 5 sampai 13 ulasan per produk, dan jejak audit pembuatan produk. Semuanya idempoten
- Admin demo: `admin@gmail.com` / `minishop12345` (default bila tidak ada `.env`, hanya untuk demo). Seeder mengikuti env di setiap boot: bila email atau password di env berubah, admin yang ada diganti di tempat (token lamanya dicabut), bukan ditambah akun baru
- Foto produk disajikan langsung oleh API dari `apps/api/public/images/products/` (`/images/products/<produk>-<nomor>.webp`), jadi tidak butuh internet. Foto utama dari Unsplash dan rawpixel (CC0); foto ke-2 dan ke-3 adalah potongan detail dari foto yang sama
- Reset total: `docker compose down -v`

Tidak perlu membuat berkas env untuk menjalankan. Bila ingin mengubah nilai, salin `.env.example` menjadi **satu** berkas `.env` di root repo (dibaca otomatis oleh Docker Compose, tidak ikut ter-commit); tidak ada `.env` di `apps/api` maupun `apps/web`. Isi password dengan nilai acak, misalnya `openssl rand -hex 24`. Password database yang berubah pada volume yang sudah ada harus diganti di Postgres juga (`ALTER USER`), atau reset volume dengan `docker compose down -v`. Semua variabel punya default:

| Env | Default | Fungsi |
|---|---|---|
| `DB_PASSWORD` | `minishop-local-password` | Password Postgres |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | lihat di atas | Akun admin seeder (password minimal 12 karakter); berlaku lagi di setiap boot |
| `WEB_ORIGIN` | `http://localhost:3000` | Origin yang diizinkan CORS |
| `VITE_API_URL` | `http://localhost:8000/api` | Alamat API yang ditanam ke build web (argumen build, bukan runtime) |
| `IDEMPOTENCY_TTL_MINUTES` | `10` | Masa berlaku `Idempotency-Key` |
| `API_DOCS_ENABLED` | `true` | Mematikan `/docs/api` bila `false` |
| `APP_URL` | `http://localhost:8000` | Alamat publik API; dipakai untuk link foto produk saat seed |
| `ADMIN_TOKEN_TTL_MINUTES` | `480` | Masa berlaku token admin |
| `DB_STATEMENT_TIMEOUT_MS`, `DB_IDLE_IN_TRANSACTION_TIMEOUT_MS`, `DB_CONNECT_TIMEOUT_SECONDS` | `5000`, `10000`, `3` | Batas waktu database |

`APP_KEY` dibuat otomatis saat boot pertama dan disimpan di volume, tidak perlu diisi.

## Pengembangan

```
pnpm install
pnpm moon run api:test              # unit + fitur, ke Postgres sungguhan di container
pnpm moon run api:test-concurrency  # database sungguhan: proses paralel (tanpa oversell, tanpa deadlock) dan kegagalan (koneksi dibunuh, baris terkunci)
pnpm moon run api:check             # Laravel Pint (gate)
pnpm moon run api:format            # Laravel Pint (menulis)
pnpm moon run api:openapi           # ekspor dokumen OpenAPI ke apps/api/openapi.json (berkas generated, di-.gitignore)
```

Semua perintah PHP berjalan di container (`api-tools`), jadi versi PHP selalu sama dengan produksi.

Web (`apps/web`):

```
pnpm moon run web:check       # Biome (gate)
pnpm moon run web:typecheck   # tsc, setelah menyusun pesan Paraglide
pnpm moon run web:test        # Vitest + Testing Library
pnpm moon run web:build       # build produksi ke apps/web/dist
pnpm --filter @minishop/web dev   # server dev di :3000, proxy /api ke :8000 (ubah dengan API_PROXY_TARGET)
```

Tes end-to-end Playwright berjalan di browser sungguhan terhadap web dan API yang hidup, dari pembeli memesan sampai admin melihat pesanannya:

```
E2E_BASE_URL=http://localhost:3000 E2E_ADMIN_EMAIL=... E2E_ADMIN_PASSWORD=... pnpm --filter @minishop/web e2e
```

Bila Chrome sudah terpasang, tambahkan `E2E_CHANNEL=chrome` agar tidak perlu mengunduh browser. Bila API tidak dilayani dari origin yang sama dengan web (stack compose menyajikan web dan API di port berbeda), isi `E2E_API_URL` dengan alamat API; bila web diakses lewat IP jaringan tanpa HTTPS, isi `E2E_SECURE_ORIGIN` dengan origin web itu agar Chrome menganggapnya aman (dibutuhkan `crypto.randomUUID` dan Web Worker). Tes memakai data yang ada (membuat pesanan dan ulasan), jadi jalankan terhadap lingkungan demo atau uji, bukan data sungguhan. Login admin dibatasi 5 kali per menit, jadi suite hanya login satu kali.

## Endpoint API

Prefix `/api/v1`. Sukses: `{ "data": ... }`, list: `{ "data": [...], "meta": {...} }`. Error: `application/problem+json`.

| Method | Path | Akses | Keterangan |
|---|---|---|---|
| GET | `/products` | publik | `q`, `category` (slug), `sort` (`createdAt`/`name`/`price`/`sold`), `order`, `page`, `pageSize` (10/20/50/100) |
| GET | `/products/{id}` | publik | Detail produk beserta kategori, `soldCount`, `ratingAverage`, `ratingCount`, dan sebaran bintang |
| GET | `/categories` | publik | Daftar kategori |
| GET | `/reviews` | publik | Ulasan terbaru; filter `productId`, `rating`; `sort` (`createdAt`/`rating`) |
| POST | `/products/{id}/reviews` | publik, `Idempotency-Key` | Tulis ulasan (`authorName`, `rating` 1 sampai 5, `comment` opsional); dibatasi 6 per menit per IP |
| POST | `/orders` | publik, `Idempotency-Key` | Checkout, mengurangi stok, 201 |
| GET | `/orders/{id}` | publik | Ringkasan order (id berupa ULID, tidak bisa ditebak) |
| POST | `/admin/login` | publik | Mengembalikan bearer token (8 jam), dibatasi 5 percobaan per menit |
| POST | `/admin/logout` | admin | Mencabut token |
| GET | `/admin/me` | admin | Profil admin |
| GET | `/admin/products` | admin | Seperti publik, plus `trashed=without\|only\|with` |
| POST | `/admin/products` | admin, `Idempotency-Key` | Tambah produk; `imageUrls` berisi 0 sampai 10 link foto, urutannya menjadi urutan tampil |
| POST | `/admin/product-images` | admin | Unggah satu foto (`multipart/form-data`, field `image`; WebP, JPEG, atau PNG, sisi 200 sampai 4096 piksel, maksimal 5 MB). Nama berkas berasal dari SHA-256 isinya, jadi foto yang sama menghasilkan URL yang sama; dibatasi 30 per menit per admin. Pakai `url` hasilnya di `imageUrls` |
| GET | `/admin/products/{id}` | admin | Termasuk produk terhapus, `version` |
| PUT | `/admin/products/{id}` | admin | Wajib kirim `version`; stok tidak bisa diubah di sini |
| DELETE | `/admin/products/{id}` | admin | Soft delete |
| POST | `/admin/products/{id}/restore` | admin | Pulihkan produk |
| POST | `/admin/products/{id}/stock-adjustments` | admin | `delta` positif atau negatif, stok tidak bisa di bawah 0 |
| GET | `/admin/orders` | admin | `range` (default `7d`), `q`, `sort` (`createdAt`/`total`) |
| GET | `/admin/orders/{id}` | admin | Detail order termasuk alamat |
| GET | `/admin/dashboard` | admin | Ringkasan penjualan (`range` 7d/30d/90d) dibanding periode sebelumnya, tren harian, produk terlaris (dengan kategorinya), penjualan per kategori, kesehatan stok, peta panas pesanan (7 hari x 6 blok empat jam, zona Asia/Jakarta), corong produk (aktif, ada stok, terjual, diulas), dan sebaran bintang seluruh ulasan |
| GET | `/admin/audit-logs` | admin | `entityType`, `entityId`, `range` (default `7d`) |

Contoh daftar produk (`GET /api/v1/products?q=Kaos`):

```
200 OK
{ "data": [{ "id": "01m9dg695h5t080rttkx08sjjf", "name": "Kaos Katun Premium Polos", "price": 89000, "stock": 120,
             "imageUrls": ["http://localhost:8000/images/products/kaos-katun-premium-polos-1.webp", "..."],
             "category": { "id": "...", "name": "Fashion", "slug": "fashion" }, "createdAt": "...", "updatedAt": "..." }],
  "meta": { "page": 1, "pageSize": 10, "totalPages": 1, "isTotalExact": true, "hasNext": false } }
```

Contoh login admin (`POST /api/v1/admin/login`, lalu kirim `Authorization: Bearer <token>` ke endpoint `/admin/*`):

```
{ "email": "admin@gmail.com", "password": "..." }

200 OK
{ "data": { "token": "1|...", "expiresAt": "2026-12-09T22:39:51+00:00" } }
```

Contoh tambah produk (`POST /api/v1/admin/products`, header `Idempotency-Key`); respons 201 berbentuk sama dengan detail produk, plus `version` dan `deletedAt`:

```
{ "name": "Meja Lipat", "description": "Meja lipat aluminium", "price": 250000, "stock": 10,
  "categoryId": "01m9dg694bjah0y9hbbbcfc00y", "imageUrls": ["https://cdn.example.com/meja-1.webp", "https://cdn.example.com/meja-2.webp"] }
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

Kode error: `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `BAD_REQUEST`, `VALIDATION_FAILED`, `CONFLICT`, `TOO_MANY_REQUESTS`, `UNAVAILABLE`, `INTERNAL_ERROR`. Respons 5xx tidak pernah memuat detail internal.

## Keputusan desain

- **Tanpa oversell:** stok dikurangi dengan satu `UPDATE ... WHERE stock >= qty` per produk di dalam satu transaksi, produk diurutkan per id (tanpa deadlock), ditambah `CHECK (stock >= 0)` di database.
- **Idempotency:** `Idempotency-Key` wajib di checkout dan tambah produk. Barisnya satu transaksi dengan order, jadi gagal berarti ikut rollback. Request kembar bersamaan menunggu lalu menerima hasil yang sama. Key yang sama dengan isi berbeda ditolak.
- **Harga selalu dari database**, tidak dari klien. Order menyimpan snapshot nama dan harga.
- **Produk:** soft delete, `version` untuk optimistic lock, dan `audit_logs` untuk riwayat perubahan admin.
- **Banyak foto per produk:** tabel `product_images` (urutan lewat `position`, maksimal 10 per produk, tanpa duplikat). Respons produk memuat `imageUrls` berurutan, foto pertama dipakai sebagai sampul. Mengubah galeri satu transaksi dengan perubahan produk dan tercatat di riwayat audit.
- **Unggah foto:** browser mengecilkan foto (maksimal 1600 piksel, WebP) di Web Worker lalu mengirimnya satu per satu dengan progres; server memeriksa isi berkas yang sebenarnya (bukan nama atau tipe kiriman klien), menyimpannya di volume `uploads` dengan nama dari hash isinya, dan mengembalikan URL. Jaringan putus diulang sampai 3 kali, kegagalan lain ditampilkan per foto dengan tombol coba lagi.
- **ULID** untuk semua id, tanpa integer berurutan.
- **Database gagal tidak berarti 500:** database mati, koneksi putus, timeout, lock, dan deadlock dipetakan lewat SQLSTATE ke `503 UNAVAILABLE` dengan `Retry-After`. Koneksi punya batas waktu 3 detik, query 5 detik. Liveness tetap hidup, readiness melaporkan 503, dan API pulih sendiri begitu database kembali tanpa restart.
- **Koneksi mati di tengah checkout** membatalkan semuanya (order, item, stok, dan baris idempotency), sehingga retry dengan key yang sama membuat tepat satu order. Dibuktikan dengan test yang membunuh koneksi sungguhan dengan `pg_terminate_backend`.
- **Produk berubah di tengah jalan:** produk dihapus, dipulihkan, atau harganya diubah setelah order dibuat tidak mengubah order lama; replay `Idempotency-Key` tetap mengembalikan order asli.

## Known limitations

- Keranjang disimpan di `localStorage` peramban, jadi tidak ikut berpindah perangkat.
- Bundel JavaScript awal web sekitar 348 KB gzip, di atas anggaran 200 KB; halaman produk admin memuat sekitar 29 KB gzip tambahan hanya saat dibuka.
- Satu admin dari seeder; tidak ada register, reset password, atau role.
- `Idempotency-Key` berlaku 10 menit; retry setelah itu dianggap order baru.
- Satu replika saja: migrate saat boot dan rate limit (cache database) tidak dirancang untuk banyak replika.
- Role database demo adalah superuser dan password default tertulis; ganti keduanya di lingkungan sungguhan, dan set `API_DOCS_ENABLED=false`.
- Foto produk disimpan sebagai link `http(s)`; foto yang diunggah lewat `/admin/product-images` tidak otomatis dihapus bila akhirnya tidak dipakai produk (tidak ada pembersihan berkala). `PUT /admin/products/{id}` mengganti seluruh galeri, dan tanpa `imageUrls` berarti galeri dikosongkan.
- Link foto seed memakai `APP_URL` saat produk pertama kali dibuat; ubah `APP_URL` pada instalasi yang sudah berjalan tidak mengubah link yang sudah tersimpan.
- Tidak ada payment, pengiriman, atau status order, sesuai batasan soal.
- Server menagih harga produk saat checkout. Bila admin mengubah harga setelah pembeli melihatnya, pembeli tidak diberi tahu oleh API; frontend harus memvalidasi ulang harga, stok, dan keberadaan produk di keranjang sebelum checkout.
- Restart container Postgres di tengah beban dicoba manual (`docker compose stop db` lalu `start db`), tidak otomatis di test. Rate limit memakai cache database, jadi saat database mati ia ikut gagal (tetap 503, bukan 500).
- Total halaman dihitung dengan batas 10.000 baris (`isTotalExact` menandai bila terpotong).
- OpenAPI menghasilkan satu peringatan Scramble `JR001` yang kosmetik (skema `JsonResource` kosong).
- Config bawaan skeleton Laravel (`config/*.php`) masih memuat komentar bawaan; kode proyek tidak.
- Repo git lokal sudah dibuat tetapi belum ada commit, dan belum ada CI.

## Penggunaan AI

Lihat [AI_USAGE.md](AI_USAGE.md): tools yang dipakai dan dua prompt krusial (checkout tanpa oversell, dan kegagalan infrastruktur).

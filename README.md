# CIBO - Cinema Booking System

Aplikasi web lokal sistem pemesanan tiket bioskop berbasis **Monolit Inertia** untuk proyek kelompok mata kuliah **Web Framework (INF625313)**, Semester 5, Teknik Informatika.

## Stack Teknologi

- **Backend:** Laravel 13, PHP >= 8.4, PostgreSQL
- **Frontend:** Inertia 3, React 19, Tailwind CSS 4, Vite 8, Ziggy (`route()`)
- **Pengujian:** PHPUnit 12

## Modul & Relasi Basis Data

1. **Film (`films`)** -> `hasMany` **Jadwal**
2. **Jadwal (`jadwals`)** -> `belongsTo` **Film**, `hasMany` **Pemesanan**
3. **Pemesanan (`pemesanans`)** -> `belongsTo` **Jadwal**, `belongsTo` **User**

## Peran Pengguna (Ditegakkan di Server)

| Peran | Email Demo | Password | Kewenangan |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@cibo.test` | `password` | Kelola penuh Film & Jadwal, lihat `/laporan`, hapus pemesanan batal |
| **Kasir** | `kasir@cibo.test` | `password` | Lihat katalog & jadwal, input pemesanan kursi (ditolak `403` pada pengelolaan jadwal & laporan) |

## Panduan Instalasi (Uji Laptop Kosong)

Pastikan **PHP >= 8.4** (dengan ekstensi `pdo_pgsql` dan `pgsql` aktif), **Composer**, **Node.js >= 20**, dan **PostgreSQL** sudah terpasang.

1. Clone repositori dan masuk ke folder proyek:

    git clone https://github.com/BintangPrasetyo95/cibo.git
    cd cibo

2. Pasang dependensi backend dan frontend:

    composer install
    npm install

3. Siapkan berkas `.env` dan kunci aplikasi:

    cp .env.example .env
    php artisan key:generate

4. Buat dua database PostgreSQL kosong: `cibo` (aplikasi) dan `cibo_test` (khusus pengujian otomatis; diatur di `phpunit.xml`, tidak perlu masuk `.env`). Bisa lewat pgAdmin atau `psql -U postgres -c "CREATE DATABASE cibo_test;"`. Lalu sesuaikan `.env` untuk database `cibo`:

    DB_CONNECTION=pgsql
    DB_HOST=127.0.0.1
    DB_PORT=5432
    DB_DATABASE=cibo
    DB_USERNAME=postgres
    DB_PASSWORD=

5. Jalankan migrasi, seeder data contoh, dan pengujian otomatis:

    php artisan migrate:fresh --seed
    php artisan test

   Pengujian memakai database `cibo_test`, sehingga data contoh di `cibo` tidak ikut terhapus.

6. Nyalakan server pengembangan (Laravel + Vite) lalu buka `http://127.0.0.1:8000`:

    composer dev
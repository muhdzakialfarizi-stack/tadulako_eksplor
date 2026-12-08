# Panduan Instalasi & Menjalankan Tadulako Eksplor di Laptop Lain

Paket ini berisi source code lengkap aplikasi **Tadulako Eksplor**, aset frontend siap pakai (`public/build`), gambar destinasi & galeri (`public/images`), serta dump database MySQL/MariaDB (`database/tadulako_eksplor.sql`).

> Folder `vendor/` dan `node_modules/` sengaja tidak disertakan agar ukuran ZIP ringan dan rapi saat dikirim via Google Drive.

---

## 1. Persyaratan Sistem
- **PHP >= 8.3** (disarankan lewat **Laragon** atau XAMPP versi PHP 8.3+)
  - Pastikan ekstensi berikut aktif di `php.ini`: `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `gd`, `zip`, `curl`, `intl`
- **Composer** (untuk menginstal dependensi PHP ke folder `vendor/`)
- **MySQL / MariaDB** (bawaan Laragon / XAMPP)
- **Node.js (Opsional):** Tidak wajib dijalankan karena aset frontend sudah di-build di folder `public/build`. Hanya dibutuhkan jika ingin memodifikasi React/Tailwind dan menjalankan `npm install && npm run build`.

---

## 2. Import Database (`tadulako_eksplor.sql`)
1. Jalankan **MySQL / MariaDB** dari Laragon atau XAMPP.
2. Buat database baru bernama **`tadulako_eksplor`** (melalui phpMyAdmin, HeidiSQL, atau terminal).
3. Import file **`database/tadulako_eksplor.sql`** ke dalam database `tadulako_eksplor`.
   - **Via phpMyAdmin:** Pilih database `tadulako_eksplor` -> tab **Import** -> pilih `database/tadulako_eksplor.sql` -> klik **Go / Import**.
   - **Via CLI (opsional):**
     ```bash
     mysql -u root -e "CREATE DATABASE IF NOT EXISTS tadulako_eksplor CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
     mysql -u root tadulako_eksplor < database/tadulako_eksplor.sql
     ```

---

## 3. Setup & Menjalankan Proyek
Buka terminal di dalam folder `tadulako_explore`, lalu jalankan perintah berikut secara berurutan:

```powershell
# 1. Salin konfigurasi environment
copy .env.example .env

# 2. Instal dependensi PHP (membuat folder vendor/)
composer install

# 3. Generate application key Laravel
php artisan key:generate

# 4. Jalankan server lokal
php artisan serve
```

Setelah itu buka browser dan akses: **`http://127.0.0.1:8000`** *(atau lewat Virtual Host Laragon jika diletakkan di `C:\laragon\www\tadulako_explore`)*.

*(Catatan: Jika di laptop baru ingin mengubah konfigurasi database seperti username/password MySQL, sesuaikan `DB_USERNAME` dan `DB_PASSWORD` di file `.env`.)*

---

## 4. Akun Demo & Akses Halaman

### Portal Wisatawan & Mitra
- **Halaman Beranda:** `http://127.0.0.1:8000/`
- **Halaman Login Peserta & Mitra:** `http://127.0.0.1:8000/login`
  - **Wisatawan:** `wisatawan@tadulakoeksplor.id` / password: `password`
  - **Mitra Pengelola:** `mitra@tadulakoeksplor.id` / password: `password`

### Portal Khusus Administrator (Terpisah)
- **Halaman Login Admin:** `http://127.0.0.1:8000/admin/login`
  - **Super Admin:** `admin@tadulakoeksplor.id` / password: `AdminTadulako2026!`
- **Fitur Admin:** Dashboard Analitik Big Data (`20 Chart`) di `/admin/analytics` dan Manajemen `285` Destinasi di `/admin/destinations`.

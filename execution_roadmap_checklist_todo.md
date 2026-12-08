# Execution Roadmap & TODO — Tadulako Eksplor

Checklist ini disusun secara berurutan agar AI coding agent dapat mengeksekusi pembangunan sistem dari nol hingga siap demo menggunakan tech stack terbaru (**Laravel 13 + PHP 8.5 + Inertia v3 + React 19.3 + TypeScript 6.0 + Tailwind CSS v4.3 + Vite 8.4 + MySQL 9.7 LTS**).

## Phase 1: Project Setup & Dependencies

* \[ \] Inisialisasi proyek **Laravel 13** dengan **Official React Starter Kit** (`laravel new tadulako-eksplor --react`, mencakup Inertia v3 + React 19.3 + TypeScript 6.0 + Tailwind CSS v4.3 + Vite 8.4).

* \[ \] Install package PHP: `midtrans/midtrans-php`, `maatwebsite/excel`, `simplesoftwareio/simple-qrcode`, `barryvdh/laravel-dompdf`.

* \[ \] Install package NPM: `lucide-react`, `recharts@^3.11`, `leaflet`, `react-leaflet@^5`, `@types/leaflet`, `html5-qrcode`, `sonner` (untuk Toast Feedback).

* \[ \] Konfigurasi palet warna khas Sulawesi Tengah di `resources/css/app.css` menggunakan `@theme` (Tailwind CSS v4).

* \[ \] Konfigurasi `.env` untuk database **MySQL 9.7 LTS** dan credential **Midtrans Sandbox** (`MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`, `MIDTRANS_IS_PRODUCTION=false`).

* \[ \] Setup `RoleMiddleware` (`tourist`, `partner`, `admin`), pengecualian webhook Midtrans pada `PreventRequestForgery` (Laravel 13), dan Inertia v3 **Flash Data** untuk toast notification.

## Phase 2: Database Migrations & Seeding (285 Destinasi)

* \[ \] Buat migration untuk tabel: `users`, `destinations`, `vehicle_recommendations`, `accommodations`, `bookings`, `booking_logs`.

* \[ \] Buat Model Eloquent beserta relasinya (`User`, `Destination`, `VehicleRecommendation`, `Accommodation`, `Booking`, `BookingLog`).

* \[ \] Tempatkan `Dataset_Destinasi_Wisata_Sulawesi_Tengah.xlsx` di `database/data/`.

* \[ \] Buat `DestinationExcelSeeder.php` untuk mengimpor seluruh **285 destinasi** (termasuk 7 gunung dari sheet `Dataset_Gunung`) lengkap dengan koordinat realistis per kabupaten, harga tiket, kuota 100/hari, status SIMAKSI gunung, dan flag `has_onsite_lodging`.

* \[ \] Buat `VehicleRecommendationSeeder.php` dan `AccommodationSeeder.php` (minimal 60–100 penginapan tersebar di 13 kabupaten/kota Sulawesi Tengah).

* \[ \] Buat `BigDataDummyTransactionSeeder.php` untuk men-generate 2.000 data booking historis (lintas 12 bulan & 38 provinsi Indonesia, mencakup status `paid`, `checked_in`, `cancelled`, `rescheduled`) agar 25 Chart langsung terisi penuh.

## Phase 3: Core Services & Backend Logic

* \[ \] Buat `QuotaService.php`: cek sisa kuota (maks 100/hari), validasi jalur gunung/SIMAKSI, dan validasi aturan pembatalan/reschedule sebelum H-3 (72 jam).

* \[ \] Buat `RecommendationService.php`: ambil rekomendasi kendaraan berdasarkan destinasi & query Haversine untuk 5 penginapan terdekat.

* \[ \] Buat `MidtransService.php`: generate Snap Token, handle Webhook Notification, update status `PAID`, hitung komisi platform 5% & pendapatan Mitra 95%.

* \[ \] Buat `TicketController.php`: generate QR Code dan export E-Ticket PDF (`dompdf`).

## Phase 4: Frontend — Wisatawan (Public & Booking)

* \[ \] Buat komponen global `ToastFeedback` (`sonner`), `SkeletonCard`, `ConfirmModal`, dan `InteractiveMap` (Leaflet.js + React 19).

* \[ \] Bangun halaman `Home.tsx` & `Destinations/Index.tsx` (Pencarian, Filter 13 Kabupaten, Filter Kategori, Filter On-Site Lodging, Toggle Grid/Map).

* \[ \] Bangun halaman `Destinations/Show.tsx`:

  * Detail destinasi + Peta Leaflet.

  * Panel Rekomendasi Kendaraan Otomatis.

  * Badge & Panel Penginapan *On-Site* (jika tersedia) + Daftar Penginapan Terdekat (dengan tracking `click_count` via Inertia v3 `useHttp`).

  * Widget Cek Kuota Real-Time (100/hari) + Checkbox SIMAKSI (jika gunung) + Tombol Checkout.

* \[ \] Bangun halaman `Bookings/Checkout.tsx` (integrasi Midtrans Snap Popup) & `Bookings/MyBookings.tsx` (tombol E-Ticket, Cancel H-3, Reschedule H-3 dengan feedback jelas).

* \[ \] Bangun halaman `Bookings/ETicket.tsx` (tampilan tiket + QR Code + tombol Download PDF).

## Phase 5: Frontend & Backend — Mitra Pengelola

* \[ \] Bangun `Partner/Dashboard.tsx` (ringkasan kunjungan hari ini, pendapatan bersih 95%, sisa kuota).

* \[ \] Bangun `Partner/ManageDestination.tsx` (edit kuota, harga, status jalur gunung buka/tutup, info penginapan *on-site*).

* \[ \] Bangun `Partner/Scanner.tsx` (integrasi kamera QR Scanner `html5-qrcode` + input manual kode booking untuk Check-In).

## Phase 6: Big Data Analytics Dashboard (WAJIB 25 Chart)

* \[ \] Bangun `BigDataService.php` dengan 25 method agregasi SQL terstruktur (sesuai daftar 25 Chart di `PRD.md`) + Laravel Cache + Inertia v3 `Inertia::defer()` untuk loading progresif.

* \[ \] Bangun halaman `Admin/BigDataAnalytics.tsx` dengan 5 Tab Navigasi (masing-masing 5 Chart **Recharts v3.11** yang responsif dan interaktif dengan tooltip):

  * \[ \] Tab 1: Tren Pemesanan & Pendapatan (Chart 1–5)

  * \[ \] Tab 2: Perilaku Wisatawan & Demografi Nasional (Chart 6–10)

  * \[ \] Tab 3: Okupansi Kuota, Operasional & Gunung (Chart 11–15)

  * \[ \] Tab 4: Pembatalan, Reschedule & Retensi (Chart 16–20)

  * \[ \] Tab 5: Rekomendasi Ekosistem Kendaraan & Penginapan (Chart 21–25)

* \[ \] Tambahkan Filter Global (Rentang Tanggal & Kabupaten/Kota) yang memperbarui seluruh chart secara dinamis dengan feedback loading.

## Phase 7: Testing & Final Polish

* \[ \] Uji alur end-to-end: Booking $\rightarrow$ Midtrans Sandbox $\rightarrow$ E-Ticket QR $\rightarrow$ Scan Check-In Mitra.

* \[ \] Uji edge cases: Kuota ke-101 ditolak, Gunung status tutup tidak bisa dibooking, Cancel/Reschedule di H-2 ditolak otomatis.

* \[ \] Verifikasi seluruh 25 Chart Big Data tampil rapi tanpa error TypeScript 6.0 (`npx tsc --noEmit && npm run build`).
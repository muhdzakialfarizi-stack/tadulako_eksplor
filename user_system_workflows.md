# User & System Workflows — Tadulako Eksplor

## 1. Alur Pemesanan Tiket Wisatawan (End-to-End)
```mermaid
flowchart TD
    A[Wisatawan Cari Destinasi] --> B[Buka Detail Destinasi]
    B --> C{Cek Rekomendasi Otomatis}
    C -->|Tampil| C1[Rekomendasi Kendaraan dari Bandara/Pelabuhan]
    C -->|Tampil| C2[Badge Penginapan On-Site & Hotel Terdekat via Haversine]
    B --> D[Pilih Tanggal Kunjungan & Jumlah Tiket]
    D --> E{Validasi Kuota 100/Hari}
    E -->|Penuh| F[Toast Error: Kuota Penuh, Pilih Tanggal Lain]
    E -->|Tersedia| G{Apakah Kategori Gunung?}
    G -->|Ya| H{Jalur Buka & SIMAKSI Dicentang?}
    H -->|Tidak| I[Blokir Checkout + Pesan Peringatan]
    H -->|Ya| J[Buat Booking Status: PENDING]
    G -->|Tidak| J
    J --> K[Buka Midtrans Snap Sandbox]
    K --> L{Pembayaran Berhasil?}
    L -->|Ya| M[Webhook Update: PAID + Catat Komisi 5%]
    M --> N[Terbitkan E-Ticket + QR Code + PDF]
    L -->|Gagal/Expired| O[Status: EXPIRED, Kuota Dikembalikan]
```

---

## 2. Alur Pembatalan & Reschedule (Aturan H-3)
1. Wisatawan membuka menu **Tiket Saya (`/my-bookings`)**.
2. Sistem menghitung selisih waktu antara `now()` dan `visit_date`.
3. **Jika selisih $\ge$ 72 jam (Sebelum H-3):**
   - Tombol **Batalkan Tiket** dan **Ubah Jadwal (Reschedule)** aktif.
   - **Cancel:** User memilih alasan pembatalan $\rightarrow$ Konfirmasi Modal $\rightarrow$ Status menjadi `cancelled`, kuota tanggal tersebut dikembalikan, log dicatat ke `booking_logs` (masuk ke Big Data Chart #16–#20).
   - **Reschedule:** User memilih tanggal baru $\rightarrow$ Sistem cek kuota 100/hari di tanggal baru $\rightarrow$ Jika tersedia, `visit_date` diperbarui, status `rescheduled`, log dicatat.
4. **Jika selisih $< 72$ jam (Sudah H-3 atau kurang):**
   - Tombol nonaktif dengan tooltip: *"Pembatalan/Reschedule hanya dapat dilakukan maksimal sebelum H-3 kunjungan."*

---

## 3. Alur Validasi E-Ticket oleh Mitra Pengelola
1. Wisatawan tiba di lokasi wisata dan menunjukkan **E-Ticket QR Code** (dari HP atau PDF cetak).
2. Mitra login ke **Dashboard Mitra (`/partner/scanner`)**.
3. Mitra melakukan scan QR Code menggunakan kamera browser (`html5-qrcode`) atau mengetikkan `booking_code` secara manual.
4. Sistem memvalidasi:
   - Apakah tiket milik destinasi yang dikelola Mitra tersebut?
   - Apakah status pembayaran `PAID` dan `visit_date` adalah hari ini?
   - Apakah tiket belum pernah di-scan sebelumnya?
5. **Hasil:**
   - **Valid:** Status berubah menjadi `CHECKED_IN`, muncul feedback hijau + suara/animasi sukses, `checked_in_at` dicatat.
   - **Tidak Valid:** Muncul feedback merah dengan alasan spesifik (*Sudah digunakan*, *Salah tanggal*, atau *Belum dibayar*).

---

## 4. Alur Big Data Pipeline (25 Chart)
1. Setiap interaksi (Booking baru, Pembayaran Midtrans, Check-In Mitra, Pembatalan/Reschedule H-3, Klik Rekomendasi Penginapan) dicatat secara terstruktur di MySQL (`bookings`, `booking_logs`, `accommodations`).
2. Saat Super Admin membuka `/admin/analytics`, `BigDataService.php` menjalankan query agregasi per Tab (Tab 1–5) dengan dukungan filter tanggal & kabupaten.
3. Hasil agregasi di-cache selama 5 menit (dengan tombol *Refresh Data* manual) dan dikirim ke React TypeScript melalui Inertia props untuk dirender menjadi **25 Chart interaktif (Recharts)**.
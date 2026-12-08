# Product Requirements Document (PRD) — Tadulako Eksplor

## 1. Ringkasan Produk
**Tadulako Eksplor** adalah platform pemesanan tiket destinasi wisata skala nasional yang berfokus pada seluruh wilayah **Sulawesi Tengah** (13 Kabupaten/Kota, mencakup 285 destinasi wisata termasuk 7 gunung). Platform ini berfungsi layaknya *Online Travel Agent (OTA)* khusus tiket masuk wisata, dilengkapi dengan sistem rekomendasi kendaraan otomatis dari titik transit nasional, rekomendasi penginapan terdekat maupun *on-site*, validasi E-Ticket berbasis QR Code oleh Mitra Pengelola, serta **Dashboard Analitik Big Data dengan 25 Chart** untuk kebutuhan pemantauan bisnis dan akademik.

---

## 2. Target Pengguna & Role (RBAC)
1. **Wisatawan (User / National Traveler)**
   - Wisatawan domestik dari seluruh Indonesia (termasuk luar Sulawesi Tengah).
   - Dapat mencari destinasi, mengecek jadwal & kuota harian, melihat rekomendasi kendaraan & penginapan, memesan & membayar tiket masuk via Midtrans Sandbox, mengunduh E-Ticket QR Code, serta melakukan pembatalan/reschedule sebelum H-3.
2. **Mitra Pengelola Destinasi (Partner)**
   - Pengelola resmi dari masing-masing destinasi wisata.
   - Dapat mengelola jadwal buka-tutup, kuota harian (default 100/hari), status jalur/SIMAKSI (khusus gunung), informasi penginapan *on-site*, memindai/validasi QR Code pengunjung (*Check-In*), serta melihat laporan penjualan & analitik destinasi miliknya.
3. **Super Admin**
   - Pengelola utama platform Tadulako Eksplor.
   - Dapat mengelola seluruh 285 destinasi, verifikasi Mitra, manajemen data rekomendasi kendaraan & penginapan terdekat, pencatatan komisi platform (5%), serta mengakses **Dashboard Big Data Analytics (25 Chart)**.

---

## 3. Ruang Lingkup Fitur Utama (Functional Requirements)

### 3.1. Katalog & Pencarian Destinasi (285 Destinasi)
- Menampilkan seluruh 285 destinasi wisata dari `Dataset_Destinasi_Wisata_Sulawesi_Tengah.xlsx` (termasuk 7 destinasi di `Dataset_Gunung`).
- Filter berdasarkan: Kabupaten/Kota (13 wilayah), Kategori (Pantai, Gunung, Air Terjun, Danau, Budaya, dll.), Rentang Harga Tiket, Ketersediaan Penginapan *On-Site*, dan Pencarian Kata Kunci.
- Tampilan Peta Interaktif menggunakan **Leaflet.js + OpenStreetMap** yang menampilkan pin lokasi destinasi.

### 3.2. Cek Jadwal, Ketersediaan Kuota & Aturan Khusus Gunung
- **Kuota Harian:** Setiap destinasi memiliki batas kuota pengunjung harian (default **100 pengunjung/hari**). Sistem menghitung sisa kuota secara *real-time* berdasarkan tanggal kunjungan yang dipilih.
- **Khusus Kategori Gunung/Pendakian (7 Destinasi):**
  - Menampilkan status jalur pendakian (*Buka*, *Waspada*, *Tutup Sementara* karena cuaca/aktivitas vulkanik).
  - Wajib mencentang persetujuan persyaratan **SIMAKSI (Surat Izin Masuk Kawasan Konservasi)** dan mengunggah/mengisi data identitas darurat sebelum checkout.
  - Booking otomatis terkunci jika status jalur = *Tutup*.

### 3.3. Rekomendasi Kendaraan Otomatis (Non-Booking)
- Saat wisatawan melihat detail atau memesan tiket destinasi, sistem secara otomatis merekomendasikan jenis kendaraan yang sesuai untuk mencapai lokasi dari titik transit utama Sulawesi Tengah (misal: **Bandara Mutiara SIS Al-Jufrie Palu**, Pelabuhan Pantoloan, atau Terminal terdekat).
- Jenis rekomendasi: *Mobil MPV/City Car*, *Mobil 4x4 / SUV* (untuk medan ekstrem/pegunungan), *Speedboat / Kapal Ferry* (untuk Kepulauan Togean/Banggai), atau *Motor Trail*.
- Menampilkan estimasi jarak (km), estimasi waktu tempuh, estimasi biaya transportasi, dan catatan kondisi jalan. *(Hanya rekomendasi informasi, tidak dibooking di sistem).*

### 3.4. Rekomendasi Penginapan: On-Site & Terdekat (Non-Booking)
- **Penginapan On-Site:** Jika destinasi memiliki fasilitas menginap di dalam area wisata (misal: *cottage*, *homestay*, *glamping*, atau *camping ground* berbayar), sistem **wajib** menampilkan badge khusus **"Tersedia Penginapan di Lokasi (On-Site)"** beserta daftar tipe kamar/tenda, estimasi harga sewa, fasilitas, dan kontak pengelola.
- **Penginapan/Hotel Terdekat:** Sistem secara otomatis mencari hotel/penginapan terdekat dari koordinat destinasi menggunakan rumus **Haversine** (menampilkan jarak dalam km, rating, rentang harga, dan lokasi di peta Leaflet.js). *(Hanya rekomendasi informasi, tidak dibooking di sistem).*

### 3.5. Pemesanan Tiket, Pembayaran (Midtrans Sandbox) & E-Ticket
- **Booking Hanya Tiket Masuk:** Transaksi pembayaran hanya mencakup tiket masuk destinasi wisata.
- **Pembayaran:** Integrasi **Midtrans Snap Sandbox** (Virtual Account, QRIS, E-Wallet simulasi).
- **Komisi Platform:** Setiap transaksi berhasil mencatat komisi platform sebesar **5%** (dan 95% pendapatan bersih Mitra) secara otomatis di tabel pencatatan keuangan.
- **E-Ticket & QR Code:** Setelah status pembayaran `PAID`, sistem menerbitkan E-Ticket (tampilan web + tombol unduh PDF) yang memuat **QR Code unik** dan kode booking.
- **Validasi Mitra:** Mitra dapat melakukan scan QR Code (via kamera browser) atau input manual kode booking untuk mengubah status tiket menjadi `CHECKED_IN`.

### 3.6. Kebijakan Pembatalan & Reschedule (Aturan H-3)
- Wisatawan dapat mengajukan **Pembatalan (Cancel)** atau **Ubah Jadwal (Reschedule)** dengan syarat ketat: **dilakukan sebelum H-3** (minimal 72 jam sebelum tanggal kunjungan).
- Jika sudah memasuki H-3 atau kurang, tombol Cancel/Reschedule otomatis dinonaktifkan dengan pesan informatif.
- Untuk Reschedule, sistem wajib memvalidasi ketersediaan kuota (maks 100/hari) pada tanggal baru.
- Semua riwayat pembatalan & reschedule dicatat di database untuk keperluan analisis Big Data.

---

## 4. Spesifikasi Big Data Analytics — WAJIB 25 Chart
Untuk memenuhi kebutuhan mata kuliah **Big Data**, Dashboard Analitik (Super Admin & versi terfilter untuk Mitra) wajib menyediakan **25 visualisasi chart interaktif** yang dikelompokkan dalam **5 Tab Analitik** (masing-masing 5 chart):

### Tab 1: Tren Pemesanan & Pendapatan (5 Chart)
1. **Total Pendapatan Kotor vs Komisi Platform (5%) per Bulan** *(Area Chart)*
2. **Tren Jumlah Transaksi Booking Harian (30 Hari Terakhir)** *(Line Chart)*
3. **Distribusi Pendapatan per Kabupaten/Kota (13 Wilayah)** *(Horizontal Bar Chart)*
4. **Perbandingan Nilai Transaksi: Hari Kerja (Weekday) vs Akhir Pekan (Weekend)** *(Grouped Bar Chart)*
5. **Rata-rata Nilai Transaksi (AOV) per Kategori Wisata** *(Bar Chart)*

### Tab 2: Perilaku Wisatawan & Demografi Nasional (5 Chart)
6. **Asal Provinsi Wisatawan (Skala Nasional - Top 10 Provinsi)** *(Horizontal Bar Chart)*
7. **Distribusi Jumlah Pengunjung per Kategori Destinasi** *(Donut Chart)*
8. **Pola Waktu Pemesanan (Lead Time: H-1, H-3, H-7, >H-14)** *(Column Chart)*
9. **Jam Sibuk (Peak Hours) Aktivitas Booking di Platform** *(Line/Area Chart)*
10. **Rasio Wisatawan Baru vs Wisatawan Berulang (Repeat Visitors)** *(Pie Chart)*

### Tab 3: Okupansi Kuota, Operasional & Gunung (5 Chart)
11. **Top 10 Destinasi Paling Banyak Dikunjungi** *(Horizontal Bar Chart)*
12. **Tingkat Okupansi Kuota Harian (Persentase Terisi dari 100/Hari)** *(Stacked Bar Chart)*
13. **Rasio Status Tiket: Paid vs Checked-In vs No-Show** *(Stacked Column Chart)*
14. **Statistik Kunjungan & Kepatuhan SIMAKSI Khusus 7 Destinasi Gunung** *(Grouped Bar Chart)*
15. **Distribusi Penggunaan Metode Pembayaran Midtrans (VA, QRIS, E-Wallet)** *(Donut Chart)*

### Tab 4: Pembatalan, Reschedule & Retensi (5 Chart)
16. **Tren Tingkat Pembatalan (Cancellation Rate) Bulanan** *(Line Chart)*
17. **Perbandingan Jumlah Booking Berhasil vs Dibatalkan vs Di-Reschedule** *(Stacked Area Chart)*
18. **Alasan Utama Pembatalan Tiket Wisatawan** *(Horizontal Bar Chart)*
19. **Distribusi Waktu Pembatalan Sebelum H-3 (H-4, H-5, H-7, >H-7)** *(Bar Chart)*
20. **Dampak Finansial Pembatalan & Refund per Kabupaten/Kota** *(Column Chart)*

### Tab 5: Rekomendasi Ekosistem (Kendaraan & Penginapan) (5 Chart)
21. **Distribusi Rekomendasi Jenis Kendaraan Terpopuler (MPV, 4x4, Speedboat, Trail)** *(Pie/Donut Chart)*
22. **Korelasi Jarak dari Bandara Palu vs Jumlah Kunjungan Destinasi** *(Scatter Plot)*
23. **Perbandingan Minat Kunjungan: Destinasi dengan Penginapan On-Site vs Tanpa On-Site** *(Grouped Bar Chart)*
24. **Top 10 Penginapan/Hotel Terdekat yang Paling Sering Dilihat (Click-Through)** *(Horizontal Bar Chart)*
25. **Sebaran Kepadatan Destinasi & Rata-rata Harga Tiket per Kabupaten/Kota** *(Composed Chart: Bar + Line)*

---

## 5. Non-Functional Requirements
- **Interactive Feedback:** Setiap aksi pengguna (filter, booking, reschedule, validasi QR, simpan data) wajib menampilkan *feedback* visual yang jelas (Toast notification, loading spinner/skeleton, status badge, modal konfirmasi).
- **Performa:** Query 25 chart Big Data menggunakan agregasi SQL terindeks dan *caching* (Laravel Cache) agar pemuatan dashboard tetap di bawah 2 detik.
- **Keamanan:** Proteksi CSRF/XSS bawaan Laravel, validasi Midtrans Signature Key pada webhook, serta otorisasi berbasis Role (Middleware & Laravel Policy).
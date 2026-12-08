# Design System & UX Guidelines — Tadulako Eksplor

## 1. Identitas Visual & Filosofi Desain
- **Gaya Visual:** *Clean, Modern, Airy*, dan rapi dengan sentuhan identitas alam & budaya **Sulawesi Tengah (Tadulako)**.
- **Tipografi:**
  - Heading: `Plus Jakarta Sans` (Bold / SemiBold) — modern, ramah, mudah dibaca.
  - Body & UI: `Inter` (Regular / Medium) — presisi tinggi untuk tabel, angka kuota, dan grafik Big Data.

## 2. Palet Warna Khas Sulawesi Tengah
| Peran Warna | Nama Lokal | Hex Code | Penggunaan |
| :--- | :--- | :--- | :--- |
| **Primary** | *Zamrud Lore Lindu* (Emerald) | `#0F766E` | Tombol utama, header aktif, aksen alam |
| **Primary Hover** | *Deep Emerald* | `#115E59` | State hover tombol utama |
| **Secondary** | *Biru Bahari Togean* (Ocean) | `#0284C7` | Link, badge pantai/bahari, peta, info |
| **Accent** | *Emas Tenun Donggala* (Amber/Gold) | `#D97706` | Badge *On-Site Lodging*, rating bintang, highlight |
| **Background** | *Putih Bersih* | `#F8FAFC` | Latar belakang halaman utama |
| **Surface** | *Pure White* | `#FFFFFF` | Kartu destinasi, modal, container chart |
| **Text Primary** | *Slate Dark* | `#0F172A` | Judul dan teks utama |
| **Text Muted** | *Slate Gray* | `#64748B` | Subtitle, keterangan jarak, label form |
| **Danger** | *Coral Red* | `#DC2626` | Status jalur gunung tutup, tombol batal |

---

## 3. Sistem Feedback Interaktif (WAJIB pada Setiap Aksi)
Pengguna harus selalu mengetahui apa yang sedang terjadi di sistem melalui 5 mekanisme feedback berikut:

1. **Toast Notification Real-Time (`react-hot-toast` / `sonner`):**
   - Muncul di pojok kanan atas pada setiap aksi: *Berhasil menambahkan ke booking*, *Kuota tersedia (sisa 42 tiket)*, *Pembayaran berhasil diverifikasi*, *Tiket berhasil di-Check-In*, atau *Gagal: Batas pembatalan H-3 telah lewat*.
2. **Loading States & Skeleton Loaders:**
   - Saat memuat daftar 285 destinasi, peta Leaflet, atau 25 Chart Big Data, tampilkan **Animated Skeleton Cards** (bukan layar kosong).
   - Saat tombol diklik (misal *Bayar Sekarang* atau *Simpan*), tombol otomatis berubah menjadi `disabled` dengan ikon spinner dan teks progres (*"Menghubungkan ke Midtrans..."*).
3. **Real-Time Availability Indicator:**
   - Saat user memilih tanggal di kalender booking, sistem langsung menampilkan badge dinamis:
     - Hijau: `Tersedia — Sisa 78/100 Kuota`
     - Kuning: `Hampir Penuh — Sisa 8/100 Kuota`
     - Merah: `Kuota Penuh pada Tanggal Ini`
4. **Badge Informatif Khusus:**
   - **On-Site Lodging Badge:** Badge warna Emas (`#D97706`) dengan ikon rumah/tenda: *"Tersedia Penginapan di Lokasi"* di kartu & halaman detail destinasi.
   - **Mountain Status Badge:** Badge khusus untuk 7 gunung (*Jalur Buka*, *Waspada*, *Tutup — Wajib SIMAKSI*).
5. **Confirmation Modals:**
   - Setiap aksi krusial (Pembatalan tiket H-3, Reschedule, Tutup Jalur Gunung) wajib memunculkan modal konfirmasi yang menjelaskan konsekuensi aksi tersebut secara jelas.

---

## 4. Layout Halaman Utama
1. **Landing & Eksplorasi (`/` & `/destinations`):**
   - Hero section dengan search bar terpadu (Cari Destinasi / Kabupaten / Tanggal Kunjungan).
   - Toggle tampilan **Grid Kartu** dan **Peta Interaktif Leaflet.js**.
2. **Detail Destinasi (`/destinations/{slug}`):**
   - Kiri (65%): Galeri foto, deskripsi, fasilitas, **Panel Rekomendasi Kendaraan Otomatis** (dengan ikon kendaraan & estimasi dari Bandara Palu), **Panel Penginapan On-Site** (jika ada), serta **Panel Penginapan Terdekat + Peta Mini Leaflet**.
   - Kanan (35% - Sticky Card): Widget Cek Jadwal & Kuota (100/hari), Checkbox SIMAKSI (jika gunung), Ringkasan Harga, dan tombol **Pesan Tiket Sekarang**.
3. **Dashboard Big Data (`/admin/analytics`):**
   - 5 Tab Navigasi bersih (masing-masing memuat 5 chart dalam grid responsif 2 kolom + 1 full-width chart).
   - Filter global di bagian atas: *Rentang Tanggal* & *Kabupaten/Kota* dengan feedback loading bar saat data chart diperbarui.
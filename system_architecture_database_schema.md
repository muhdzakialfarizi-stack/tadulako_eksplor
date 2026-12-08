# System Architecture — Tadulako Eksplor

## 1. Tech Stack (Latest Stable Versions)
- **Backend Framework:** Laravel **13.x** (PHP **8.5** / min. PHP 8.3)
- **Starter Kit & Auth:** Laravel Official **React Starter Kit** (Inertia v3 + React 19 + TypeScript + Tailwind v4)
- **Frontend Framework:** Inertia.js **v3.11+** (mendukung *Optimistic Updates*, `useHttp`, *Flash Data*, *Deferred Props*, & *Polling*) + **React 19.3** + **TypeScript 6.0**
- **Build Tool & Runtime:** **Vite 8.4** + **Node.js 24 LTS**
- **Styling:** **Tailwind CSS v4.3** (CSS-first configuration dengan `@theme`) + `lucide-react`
- **Database:** **MySQL 9.7 LTS** (atau MySQL 8.4 LTS)
- **Payment Gateway:** Midtrans Snap API (Sandbox Mode) via `midtrans/midtrans-php`
- **Maps & Geolocation:** Leaflet.js (`react-leaflet` v5 untuk React 19) + OpenStreetMap + Rumus Haversine di Backend
- **Big Data Visualization (25 Charts):** **Recharts v3.11+** (mendukung *Native Theming* & *Responsive Containers*)
- **QR Code & PDF:** `simplesoftwareio/simple-qrcode` & `barryvdh/laravel-dompdf` (QR Scanner di browser: `html5-qrcode`)
- **Excel Seeding:** `maatwebsite/excel` (untuk mengimpor 285 destinasi dari `Dataset_Destinasi_Wisata_Sulawesi_Tengah.xlsx`)
- **Interactive Feedback:** `sonner` (Toast Notification real-time) + React 19 `useOptimistic` / `useActionState`

---

## 2. Arsitektur Folder Proyek
```text
tadulako-eksplor/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Public/ (HomeController, DestinationController)
│   │   │   ├── Booking/ (BookingController, PaymentWebhookController, TicketController)
│   │   │   ├── Partner/ (PartnerDashboardController, CheckInController, PartnerDestinationController)
│   │   │   └── Admin/ (AdminDashboardController, BigDataAnalyticsController, DestinationManageController)
│   │   └── Middleware/ (RoleMiddleware.php, HandleInertiaRequests.php)
│   ├── Models/
│   └── Services/
│       ├── MidtransService.php
│       ├── RecommendationService.php   # Logika Haversine Penginapan & Kendaraan
│       ├── QuotaService.php            # Validasi kuota 100/hari & aturan H-3
│       └── BigDataService.php          # Query agregasi untuk 25 Chart
├── database/
│   ├── migrations/
│   ├── seeders/
│   │   ├── DestinationExcelSeeder.php  # Import 285 destinasi + seeding realistis
│   │   ├── AccommodationSeeder.php
│   │   ├── VehicleRecommendationSeeder.php
│   │   └── BigDataDummyTransactionSeeder.php # Generate ribuan transaksi untuk 25 Chart
├── resources/
│   ├── css/
│   │   └── app.css                     # Tailwind CSS v4 (@import "tailwindcss"; + @theme)
│   ├── js/
│   │   ├── Components/ (UI, Map, Charts, Feedback/Toast)
│   │   ├── Layouts/ (GuestLayout, UserLayout, PartnerLayout, AdminLayout)
│   │   ├── Pages/
│   │   │   ├── Home.tsx
│   │   │   ├── Destinations/ (Index.tsx, Show.tsx)
│   │   │   ├── Bookings/ (Checkout.tsx, MyBookings.tsx, ETicket.tsx)
│   │   │   ├── Partner/ (Dashboard.tsx, Scanner.tsx, ManageDestination.tsx)
│   │   │   └── Admin/ (Dashboard.tsx, BigDataAnalytics.tsx, Destinations.tsx)
│   │   └── types/ (index.d.ts)
```

---

## 3. Skema Database (MySQL 9.7 LTS ERD)

### 3.1. `users`
- `id` (PK), `name`, `email` (unique), `password`, `phone`, `origin_province` (string, untuk demografi nasional), `role` (enum: `tourist`, `partner`, `admin`), `created_at`, `updated_at`.

### 3.2. `destinations` (285 Baris dari Excel)
- `id` (PK), `partner_id` (FK -> `users.id`, nullable)
- `name`, `slug` (unique), `regency` (Kabupaten/Kota - 13 wilayah), `category` (Pantai, Gunung, Air Terjun, Danau, Budaya, dll.)
- `description` (text), `address_detail` (text), `facilities` (json)
- `latitude` (decimal 10,7), `longitude` (decimal 10,7)
- `ticket_price` (integer, Rp), `daily_quota` (integer, default: `100`)
- `is_mountain` (boolean, default: `false`)
- `mountain_status` (enum: `open`, `caution`, `closed`, nullable)
- `requires_simaksi` (boolean, default: `false`)
- `has_onsite_lodging` (boolean, default: `false`)
- `onsite_lodging_info` (json, nullable: `{name, price_range, types, contact, facilities}`)
- `distance_from_palu_km` (decimal 8,2)
- `image_url` (string), `is_active` (boolean, default: `true`)
- `created_at`, `updated_at`.

### 3.3. `vehicle_recommendations`
- `id` (PK), `destination_id` (FK -> `destinations.id`)
- `transit_hub` (string, misal: "Bandara Mutiara SIS Al-Jufrie Palu")
- `vehicle_type` (enum: `MPV`, `SUV_4x4`, `Speedboat`, `Ferry`, `Motor_Trail`)
- `estimated_duration` (string, misal: "3 jam 30 menit")
- `estimated_cost_rp` (integer), `road_condition_note` (text).

### 3.4. `accommodations` (Penginapan/Hotel Terdekat)
- `id` (PK), `name`, `regency`, `type` (enum: `Hotel`, `Homestay`, `Resort`, `Villa`, `Guesthouse`)
- `latitude` (decimal 10,7), `longitude` (decimal 10,7)
- `price_per_night_min` (integer), `price_per_night_max` (integer)
- `rating` (decimal 2,1), `contact_phone`, `address`, `click_count` (integer, default: 0, untuk Chart #24).

### 3.5. `bookings`
- `id` (PK), `booking_code` (unique, misal: `TDL-20261201-XXXX`)
- `user_id` (FK -> `users.id`), `destination_id` (FK -> `destinations.id`)
- `visit_date` (date), `quantity` (integer), `unit_price` (integer)
- `total_amount` (integer), `platform_commission` (integer, 5% dari total_amount), `partner_net_amount` (integer, 95%)
- `payment_status` (enum: `pending`, `paid`, `expired`, `failed`, `refunded`)
- `payment_method` (string, nullable: `qris`, `bank_transfer`, `gopay`, dll.)
- `midtrans_snap_token` (string, nullable), `midtrans_transaction_id` (string, nullable)
- `booking_status` (enum: `active`, `checked_in`, `cancelled`, `rescheduled`, `no_show`)
- `checked_in_at` (timestamp, nullable), `checked_in_by` (FK -> `users.id`, nullable)
- `simaksi_agreed` (boolean, default: `false`), `emergency_contact` (string, nullable)
- `cancel_reason` (string, nullable), `cancelled_at` (timestamp, nullable)
- `created_at`, `updated_at`.

### 3.6. `booking_logs` (Audit Trail untuk Big Data)
- `id` (PK), `booking_id` (FK -> `bookings.id`), `action` (enum: `created`, `paid`, `rescheduled`, `cancelled`, `checked_in`), `old_visit_date` (date, nullable), `new_visit_date` (date, nullable), `notes` (text), `created_at`.

---

## 4. Logika Teknis Kunci
1. **Rumus Haversine (`RecommendationService.php`):**
   Menghitung jarak penginapan terdekat dari koordinat destinasi:
   $$d = 2r \arcsin\left(\sqrt{\sin^2\left(\frac{\Delta\phi}{2}\right) + \cos(\phi_1)\cos(\phi_2)\sin^2\left(\frac{\Delta\lambda}{2}\right)}\right)$$
   Diimplementasikan langsung pada query MySQL (`ST_Distance_Sphere` atau raw Haversine SQL) untuk mengambil 5 penginapan terdekat dalam radius 50 km.
2. **Validasi Pembatalan/Reschedule H-3 (`QuotaService.php`):**
   ```php
   $hoursUntilVisit = now()->diffInHours(Carbon::parse($booking->visit_date)->startOfDay(), false);
   $canModify = $hoursUntilVisit >= 72; // Minimal H-3 (72 jam)
   ```
3. **Catatan Khusus Laravel 13 & Inertia v3:**
   - Middleware CSRF di Laravel 13 menggunakan `PreventRequestForgery` (pastikan route webhook Midtrans `/api/midtrans/webhook` dikecualikan dari CSRF).
   - Gunakan **Inertia v3 Deferred Props** (`Inertia::defer(...)`) saat memuat 25 Chart Big Data agar halaman dashboard langsung terbuka dengan *Skeleton Loader* sambil data agregasi di-streaming.
   - Gunakan **Tailwind CSS v4** CSS-first configuration di `resources/css/app.css` untuk mendefinisikan palet warna khas Sulawesi Tengah (`@theme { --color-emerald-lindu: #0F766E; ... }`).
4. **Strategi Seeding 285 Destinasi (`DestinationExcelSeeder.php`):**
   - Membaca sheet utama dan sheet `Dataset_Gunung` dari `Dataset_Destinasi_Wisata_Sulawesi_Tengah.xlsx`.
   - Mengisi koordinat realistis berbasis titik pusat masing-masing dari 13 Kabupaten/Kota + jitter koordinat agar tidak bertumpuk di peta Leaflet.
   - Mengisi harga tiket realistis (Rp 10.000 – Rp 75.000), kuota default 100, status `has_onsite_lodging` (~35% destinasi), dan rekomendasi kendaraan sesuai geografis.
   - `BigDataDummyTransactionSeeder.php` men-generate 2.000 data transaksi historis lintas 12 bulan terakhir dan 38 provinsi di Indonesia agar **25 Chart Big Data** langsung hidup dan kaya data saat demo.